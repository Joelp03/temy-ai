import fs from "fs";
import OpenAI from "openai";
import { AIProvider, type AIConfig } from "./core/ai/ai-provider";
import chalk from "chalk";
import { TemyAI } from "./ui/temy-ai";


function main() {
    const temy = new TemyAI();
    temy.start();
}

main();
