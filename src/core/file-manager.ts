import fs from 'fs';
import path from 'path';

export class FileManager {
  private currentDirectory: string;

  constructor() {
    this.currentDirectory = process.cwd();
  }

  getCurrentDirectory(): string {
    return this.currentDirectory;
  }

  read(filename: string): string {
    try {
      const fullPath = path.resolve(this.currentDirectory, filename);
      return fs.readFileSync(fullPath, 'utf8');
    } catch (error) {
      throw new Error(`Error reading ${filename}: ${error}`);
    }
  }

  write(filename: string, content: string): void {
    try {
      const fullPath = path.resolve(this.currentDirectory, filename);
      fs.writeFileSync(fullPath, content, 'utf8');
    } catch (error) {
      throw new Error(`Error writing ${filename}: ${error}`);
    }
  }

  delete(filename: string): void {
    try {
      const fullPath = path.resolve(this.currentDirectory, filename);
      fs.unlinkSync(fullPath);
    } catch (error) {
      throw new Error(`Error deleting ${filename}: ${error}`);
    }
  }
  
}