# FLUX.1 Kontext Image Editor

A Next.js application that integrates with FAL AI's FLUX.1 Kontext model for AI-powered image editing. This app allows users to edit images by providing contextual prompts.

## Features

- **Image Editing**: Edit images using natural language prompts
- **Database Storage**: Track all editing requests with PostgreSQL and Drizzle ORM
- **Queue Management**: Handle long-running requests with queue system
- **Real-time Status**: Check the status of image generation requests
- **History**: View previous editing requests
- **Responsive UI**: Built with Tailwind CSS and Radix UI components

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- FAL AI API key

## Setup

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
   
   Required variables:
   - `DATABASE_URL`: PostgreSQL connection string
   - `FAL_KEY`: Your FAL AI API key

3. **Set up the database**:
   ```bash
   # Generate migration files
   npm run db:generate
   
   # Run migrations
   npm run db:migrate
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000) to view the application.

## API Endpoints

### POST `/api/generate`
Generate an edited image synchronously.

**Request Body**:
```json
{
  "prompt": "Put a donut next to the flour",
  "image_url": "https://example.com/image.jpg",
  "guidance_scale": 3.5,
  "num_images": 1,
  "output_format": "jpeg",
  "safety_tolerance": "2",
  "aspect_ratio": "1:1"
}
```

### POST `/api/queue`
Queue an image editing request for asynchronous processing.

### GET `/api/status/[id]`
Check the status of a queued request.

### GET `/api/history`
Get a list of previous editing requests.

## Database Schema

The application uses a single table `image_edit_requests` to store:
- Request parameters (prompt, image URL, settings)
- Processing status
- Generated results
- Error messages
- Timestamps

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Database**: PostgreSQL with Drizzle ORM
- **AI Integration**: FAL AI FLUX.1 Kontext
- **UI**: Tailwind CSS + Radix UI
- **TypeScript**: Full type safety

## Development Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate database migration files
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Drizzle Studio for database management

## Usage

1. **Upload Image**: Provide a publicly accessible image URL
2. **Describe Changes**: Write a natural language prompt describing what you want to change
3. **Configure Settings**: Adjust guidance scale, aspect ratio, safety tolerance, etc.
4. **Generate**: Click "Generate Edited Image" to process the request
5. **View Results**: See the edited image(s) and generation details

## FAL AI Integration

This app uses the FLUX.1 Kontext model which excels at:
- Understanding context within images
- Following detailed editing instructions
- Maintaining image quality and coherence
- Supporting various aspect ratios and formats

For more information about FLUX.1 Kontext capabilities, visit the [FAL AI documentation](https://fal.ai/models/fal-ai/flux-pro/kontext).