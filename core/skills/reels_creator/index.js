import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';

export class ReelsCreatorSkill {
  constructor() {
    this.name = 'reels_creator';
    this.prices = {
      basic: 10,
      premium: 15,
      pro: 20
    };
  }

  async process(input) {
    const { text, images, duration = 30, style = 'basic', userId } = input;
    const taskId = randomUUID();
    const outputDir = path.join(process.env.OUTPUT_DIR || '/tmp/reels-creator', taskId);
    
    fs.mkdirSync(outputDir, { recursive: true });
    
    console.log(`[ReelsCreator] Creating ${duration}s reel with ${images?.length || 0} images`);
    
    try {
      const videoPath = await this.createReel(text, images, duration, style, outputDir);
      const previewPath = await this.createPreview(videoPath, outputDir);
      
      return {
        taskId,
        status: 'completed',
        videoPath,
        previewPath,
        duration,
        style,
        price: this.prices[style]
      };
    } catch (error) {
      console.error(`[ReelsCreator] Error: ${error.message}`);
      return { taskId, status: 'failed', error: error.message };
    }
  }

  async createReel(text, images, duration, style, outputDir) {
    const videoPath = path.join(outputDir, 'reel.mp4');
    
    const frames = [];
    const frameCount = Math.ceil(duration * 1);
    const frameDuration = duration / frameCount;
    
    for (let i = 0; i < frameCount; i++) {
      const framePath = path.join(outputDir, `frame_${i}.jpg`);
      frames.push(framePath);
      
      const sharp = require('sharp');
      const img = images?.[i % images.length] || this.createPlaceholderFrame(text, i, frameCount);
      
      await sharp(img)
        .resize(1080, 1920)
        .jpeg({ quality: 90 })
        .toFile(framePath);
    }
    
    await this.encodeVideo(frames, frameDuration, videoPath);
    
    return videoPath;
  }

  createPlaceholderFrame(text, index, total) {
    const canvas = require('canvas');
    const cvs = canvas.createCanvas(1080, 1920);
    const ctx = cvs.getContext('2d');
    
    const gradient = ctx.createLinearGradient(0, 0, 1080, 1920);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 1920);
    
    ctx.fillStyle = 'white';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`Frame ${index + 1}/${total}`, 540, 960);
    
    return cvs.toDataURL('image/jpeg');
  }

  async encodeVideo(frames, frameDuration, outputPath) {
    return new Promise((resolve, reject) => {
      const ffmpeg = require('fluent-ffmpeg');
      
      const concatPath = outputPath.replace('.mp4', '_input.txt');
      const inputContent = frames.map(f => `file '${f}'`).join('\n');
      fs.writeFileSync(concatPath, inputContent);
      
      ffmpeg()
        .input(concatPath)
        .inputFormat('concat')
        .input fps = 1 / frameDuration
        .output(outputPath)
        .size('1080x1920')
        .videoCodec('libx264')
        .outputOptions([
          '-pix_fmt yuv420p',
          '-movflags +faststart',
          '-vf "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2"'
        ])
        .on('end', () => {
          frames.forEach(f => fs.unlinkSync(f));
          fs.unlinkSync(concatPath);
          resolve(outputPath);
        })
        .on('error', reject)
        .run();
    });
  }

  async createPreview(videoPath, outputDir) {
    const previewPath = path.join(outputDir, 'preview.jpg');
    const ffmpeg = require('fluent-ffmpeg');
    
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .screenshots({
          timestamps: ['00:00:01'],
          filename: 'preview.jpg',
          folder: outputDir,
          size: '540x960'
        })
        .on('end', () => resolve(previewPath))
        .on('error', reject);
    });
  }

  getPrice(style) {
    return this.prices[style] || this.prices.basic;
  }
}