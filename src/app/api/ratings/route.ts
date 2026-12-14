import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

type RatingDoc = {
  tuitionId: string;
  rating: number;
  comment: string;
  reviewerName: string;
  reviewerEmail: string;
  reviewerId: string;
  createdAt: string;
};

function isValidRating(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tuitionId = searchParams.get("tuitionId")?.trim();

    const collection = db.collection<RatingDoc>("ratings");
    const filter = tuitionId ? { tuitionId } : {};
    const ratings = await collection.find(filter).sort({ createdAt: -1 }).toArray();

    const count = ratings.length;
    const avg =
      count > 0
        ? ratings.reduce((sum, item) => sum + (Number(item.rating) || 0), 0) / count
        : 0;

    return NextResponse.json({
      ratings: ratings.map((r) => ({
        ...r,
        _id: r._id?.toString(),
      })),
      avgRating: Number(avg.toFixed(2)),
      count,
    });
  } catch (error) {
    console.error("GET /api/ratings failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch ratings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<RatingDoc>;

    const tuitionId = typeof body.tuitionId === "string" ? body.tuitionId.trim() : "";
    const rating = body.rating;
    const comment = typeof body.comment === "string" ? body.comment.trim() : "";
    const reviewerName =
      typeof body.reviewerName === "string" ? body.reviewerName.trim() : "Anonymous";
    const reviewerEmail =
      typeof body.reviewerEmail === "string" ? body.reviewerEmail.trim().toLowerCase() : "";
    const reviewerId =
      typeof body.reviewerId === "string" ? body.reviewerId.trim() : "";

    if (!tuitionId) {
      return NextResponse.json({ error: "tuitionId is required" }, { status: 400 });
    }

    if (!isValidRating(rating)) {
      return NextResponse.json(
        { error: "rating must be an integer between 1 and 5" },
        { status: 400 }
      );
    }

    const collection = db.collection<RatingDoc>("ratings");

    // If the same logged-in user already rated this tuition, update their rating instead of duplicating.
    if (reviewerId) {
      const existing = await collection.findOne({ tuitionId, reviewerId });
      if (existing) {
        await collection.updateOne(
          { _id: existing._id },
          {
            $set: {
              rating,
              comment,
              reviewerName,
              reviewerEmail,
              createdAt: new Date().toISOString(),
            },
          }
        );

        const updated = await collection.findOne({ _id: existing._id });
        return NextResponse.json(
          {
            success: true,
            updated: true,
            rating: updated ? { ...updated, _id: updated._id?.toString() } : null,
          },
          { status: 200 }
        );
      }
    }

    const doc: RatingDoc = {
      tuitionId,
      rating,
      comment,
      reviewerName,
      reviewerEmail,
      reviewerId,
      createdAt: new Date().toISOString(),
    };

    const result = await collection.insertOne(doc);

    return NextResponse.json(
      {
        success: true,
        updated: false,
        rating: { ...doc, _id: result.insertedId.toString() },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/ratings failed:", error);
    return NextResponse.json(
      { error: "Failed to save rating" },
      { status: 500 }
    );
  }
}
