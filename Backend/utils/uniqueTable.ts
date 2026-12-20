import dotenv from "dotenv";
dotenv.config();

import { Redis } from "@upstash/redis";

const redis = new Redis({
    url: "https://merry-gorilla-235493.upstash.io",
    token: process.env.REDIS_PASSWORD,
});

async function getUniqueRandomValue(tables: string[], medium_tables: string) {

    console.log("Hello")
    // Step 1: Get the current list of used values
    const raw = await redis.get(medium_tables);
    console.log(raw)
    const used = raw ? raw : [];
    

    // Step 2: Reset if all have been used
    if (used.length >= 110) {
        await redis.del(medium_tables);
        return getUniqueRandomValue(tables, medium_tables); // Recursive call after reset
    }

    // Step 3: Pick from remaining values
    const remaining = tables.filter((val) => !used.includes(val));
    const selected = remaining[Math.floor(Math.random() * remaining.length)];

    // Step 4: Update the used list in Redis
    await redis.set(medium_tables, JSON.stringify([...used, selected]));

    return selected;
}

export { getUniqueRandomValue };
