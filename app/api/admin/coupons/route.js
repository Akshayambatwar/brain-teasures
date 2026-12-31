import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("bookstore");

    const coupons = await db
      .collection("coupons")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(coupons);
  } catch (error) {
    console.error("Fetch coupons error:", error);
    return NextResponse.json(
      { error: "Failed to fetch coupons" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const code = (body.code || "").trim().toUpperCase();
    const type = body.type;
    const value = Number(body.value) || 0;
    const minOrderAmount = body.minOrderAmount
      ? Number(body.minOrderAmount)
      : 0;
    const expiryDate = body.expiryDate ? new Date(body.expiryDate) : null;

    if (!code) {
      return NextResponse.json(
        { error: "Coupon code is required" },
        { status: 400 }
      );
    }

    if (!["percentage", "fixed", "shipping"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid coupon type" },
        { status: 400 }
      );
    }

    if (type !== "shipping" && value <= 0) {
      return NextResponse.json(
        { error: "Discount value must be greater than 0" },
        { status: 400 }
      );
    }

    if (type === "percentage" && value > 100) {
      return NextResponse.json(
        { error: "Percentage discount cannot exceed 100%" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("bookstore");

    const existing = await db.collection("coupons").findOne({ code });
    if (existing) {
      return NextResponse.json(
        { error: `Coupon "${code}" already exists` },
        { status: 409 }
      );
    }

    const doc = {
      code,
      type,
      value: type === "shipping" ? 0 : value,
      minOrderAmount,
      expiryDate,
      active: true,
      createdAt: new Date(),
    };

    const result = await db.collection("coupons").insertOne(doc);

    return NextResponse.json({ ...doc, _id: result.insertedId }, { status: 201 });
  } catch (error) {
    console.error("Create coupon error:", error);
    return NextResponse.json(
      { error: "Failed to create coupon" },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const { couponId, active } = await req.json();
    if (!couponId || typeof active !== "boolean") {
      return NextResponse.json(
        { error: "couponId and active boolean are required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("bookstore");

    await db.collection("coupons").updateOne(
      { _id: new ObjectId(couponId) },
      { $set: { active, updatedAt: new Date() } }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update coupon error:", error);
    return NextResponse.json(
      { error: "Failed to update coupon" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { couponId } = await req.json();
    if (!couponId) {
      return NextResponse.json(
        { error: "couponId is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("bookstore");

    await db.collection("coupons").deleteOne({ _id: new ObjectId(couponId) });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete coupon error:", error);
    return NextResponse.json(
      { error: "Failed to delete coupon" },
      { status: 500 }
    );
  }
}
