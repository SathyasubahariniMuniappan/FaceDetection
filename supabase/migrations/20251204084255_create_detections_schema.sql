/*
  # Face Mask Detection Schema

  ## Overview
  Creates the database schema for storing face mask detection results and statistics.

  ## New Tables
  
  ### `detections`
  Stores individual face mask detection results from camera or uploaded images.
  
  - `id` (uuid, primary key) - Unique identifier for each detection
  - `result` (text) - Detection result: 'mask_detected', 'no_mask', or 'uncertain'
  - `confidence` (numeric) - Confidence score of the detection (0-100)
  - `source` (text) - Source of detection: 'camera' or 'upload'
  - `created_at` (timestamptz) - Timestamp when detection was performed
  - `session_id` (text, optional) - Groups multiple detections from same session
  
  ## Security
  
  - Enable Row Level Security (RLS) on all tables
  - Public read access for demonstration purposes
  - Public insert access to allow detections from any user
  
  ## Indexes
  
  - Index on `created_at` for efficient time-based queries
  - Index on `result` for filtering by detection type
*/

-- Create detections table
CREATE TABLE IF NOT EXISTS detections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  result text NOT NULL CHECK (result IN ('mask_detected', 'no_mask', 'uncertain')),
  confidence numeric NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  source text NOT NULL CHECK (source IN ('camera', 'upload')),
  session_id text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_detections_created_at ON detections(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_detections_result ON detections(result);
CREATE INDEX IF NOT EXISTS idx_detections_session ON detections(session_id);

-- Enable Row Level Security
ALTER TABLE detections ENABLE ROW LEVEL SECURITY;

-- Allow public read access (for demonstration/public dashboard)
CREATE POLICY "Public read access"
  ON detections
  FOR SELECT
  TO public
  USING (true);

-- Allow public insert access (anyone can submit detections)
CREATE POLICY "Public insert access"
  ON detections
  FOR INSERT
  TO public
  WITH CHECK (true);