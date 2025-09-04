import fs from "fs";
import OpenAI from "openai";
import { AIProvider, type AIConfig } from "./core/ai/ai-provider";
import chalk from "chalk";
import { AIFileGen } from "./ui/ai-filegen";


function main() {
    const aiFileGen = new AIFileGen();
    aiFileGen.start();
}

main();