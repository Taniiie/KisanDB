import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { generateMongoQuery } from '@/lib/ai';
import { getUserIdFromRequest } from '@/lib/auth';
import { predictCropPrices } from '@/lib/prediction';
import Price from '@/lib/models/Price';
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
    try {
        const userId = getUserIdFromRequest(req);
        if (!userId) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        const { query } = await req.json();

        // 1. Generate MongoDB Query using Groq AI
        const aiResult = await generateMongoQuery(query, "Crops: Wheat, Rice, Corn, Mustard. Context: Prices collection contains historical mandi data.");

        await dbConnect();

        // 2. Handle Price Prediction Intent
        if (aiResult.intent === "price_prediction" && aiResult.cropName) {
            try {
                // Try proxying to the Python Flask ML Server for high-accuracy
                const flaskRes = await fetch("http://localhost:5000/predict", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ crop: aiResult.cropName, days: 7 })
                });

                if (flaskRes.ok) {
                    const predictionData = await flaskRes.json();
                    return NextResponse.json({
                        success: true,
                        intent: "price_prediction",
                        query: aiResult.translation,
                        prediction: predictionData, // Flask response format matches PredictionSummary
                        advice: predictionData.hindi_advice || aiResult.advice
                    });
                }
            } catch (flaskErr) {
                console.warn("Flask ML Server unreachable, falling back to JS engine.");
            }

            // Fallback: Fetch historical data for this crop from local DB
            const historicalData = await Price.find({
                crop: aiResult.cropName
            })
                .sort({ date: 1 })
                .limit(30);

            if (historicalData.length > 0) {
                const prediction = predictCropPrices(aiResult.cropName, historicalData, 7);

                return NextResponse.json({
                    success: true,
                    intent: "price_prediction",
                    query: aiResult.translation,
                    prediction: prediction,
                    advice: aiResult.advice
                });
            }
        }

        // 3. Handle Live Mandi Info Intent
        if (aiResult.intent === "mandi_info" && aiResult.cropName) {
            try {
                // Proxy to specialized Live Mandi Flask server
                const mandiRes = await fetch("http://localhost:5001/mandi/live", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ commodity: aiResult.cropName })
                });

                if (mandiRes.ok) {
                    const mandiData = await mandiRes.json();
                    return NextResponse.json({
                        success: true,
                        intent: "mandi_info",
                        query: aiResult.translation,
                        mandiData: mandiData,
                        advice: mandiData.advice || aiResult.advice
                    });
                }
            } catch (mandiErr) {
                console.warn("Mandi Live Server unreachable.");
            }
        }

        // 4. Fallback to normal Data Query
        const db = mongoose.connection.db;
        if (!db) throw new Error("Database not connected");

        // Inject userId filter into the pipeline for data isolation
        const userFilter = { $match: { userId: new mongoose.Types.ObjectId(userId) } };
        const pipeline = [userFilter, ...aiResult.pipeline];

        let result: any[] = [];
        try {
            result = await db.collection(aiResult.collection).aggregate(pipeline).toArray();
        } catch (e) {
            console.error("Aggregation failed", e);
            result = [];
        }

        return NextResponse.json({
            success: true,
            intent: "data_query",
            query: aiResult.translation,
            mongoQuery: aiResult.pipeline,
            collection: aiResult.collection,
            data: result,
            advice: aiResult.advice
        });

    } catch (error: any) {
        console.error("Query API Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
