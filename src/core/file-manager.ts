import * as fs from 'fs-extra';
import path from 'path';

export class FileManager {
  private currentDirectory: string;

  constructor() {
    this.currentDirectory = process.cwd();
  }

  getCurrentDirectory(): string {
    return this.currentDirectory;
  }

  async read(filename: string): Promise<string> {
    try {
      const fullPath = path.resolve(this.currentDirectory, filename);
      return await fs.readFile(fullPath, 'utf8');
    } catch (error) {
      throw new Error(`Error reading ${filename}: ${error}`);
    }
  }

  async write(filename: string, content: string): Promise<void> {
    try {
      const fullPath = path.resolve(this.currentDirectory, filename);
      await fs.writeFile(fullPath, content, 'utf8');
    } catch (error) {
      throw new Error(`Error writing ${filename}: ${error}`);
    }
  }

  async mkdir(dirname: string): Promise<void> {
    try {
      const fullPath = path.resolve(this.currentDirectory, dirname);
      await fs.mkdir(fullPath);
    } catch (error) {
      throw new Error(`Error creating directory ${dirname}: ${error}`);
    }
  }

  async rm(filename: string): Promise<void> {
    try {
      const fullPath = path.resolve(this.currentDirectory, filename);
      await fs.rm(fullPath);
    } catch (error) {
      throw new Error(`Error deleting ${filename}: ${error}`);
    }
  }

  async append(filename: string, content: string): Promise<void> {
    try {
      const fullPath = path.resolve(this.currentDirectory, filename);
      await fs.appendFile(fullPath, content, 'utf8');
    } catch (error) {
      throw new Error(`Error appending to ${filename}: ${error}`);
    }
  }
  
}