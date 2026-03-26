import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

export class PhotoRestoreSkill {
  constructor() {
    this.name = 'photo_restore';
    this.prices = {
      basic: 5,
      premium: 10,
      ultra: 15
    };
  }

  async process(input) {
    const { imagePath, mode = 'basic', userId } = input;
    const taskId = randomUUID();
    const outputDir = path.join(process.env.OUTPUT_DIR || '/tmp/photo-restore', taskId);
    
    fs.mkdirSync(outputDir, { recursive: true });
    
    console.log(`[PhotoRestore] Processing ${imagePath} in ${mode} mode`);
    
    try {
      const enhancedPath = await this.enhanceImage(imagePath, outputDir, mode);
      const thumbnailPath = await this.createThumbnail(enhancedPath, outputDir);
      
      return {
        taskId,
        status: 'completed',
        originalPath: imagePath,
        enhancedPath,
        thumbnailPath,
        mode,
        price: this.prices[mode]
      };
    } catch (error) {
      console.error(`[PhotoRestore] Error: ${error.message}`);
      return { taskId, status: 'failed', error: error.message };
    }
  }

  async enhanceImage(inputPath, outputDir, mode) {
    const outputPath = path.join(outputDir, 'enhanced.jpg');
    const scale = mode === 'ultra' ? 4 : mode === 'premium' ? 2 : 1;
    
    return new Promise((resolve, reject) => {
      const sharp = require('sharp');
      
      sharp(inputPath)
        .resize(scale * 1024, scale * 1024, { fit: 'inside', withoutEnlargement: true })
        .sharpen({ sigma: 1.5 })
        .normalize()
        .jpeg({ quality: 95 })
        .toFile(outputPath)
        .then(() => resolve(outputPath))
        .catch(reject);
    });
  }

  async createThumbnail(imagePath, outputDir) {
    const thumbPath = path.join(outputDir, 'thumbnail.jpg');
    const sharp = require('sharp');
    
    await sharp(imagePath)
      .resize(400, 400, { fit: 'cover' })
      .jpeg({ quality: 80 })
      .toFile(thumbPath);
    
    return thumbPath;
  }

  getPrice(mode) {
    return this.prices[mode] || this.prices.basic;
  }
}