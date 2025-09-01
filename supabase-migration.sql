-- Migration script to add boards functionality to existing kanban database
-- Run this in your Supabase SQL Editor

-- 1. Create the boards table
CREATE TABLE IF NOT EXISTS boards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL DEFAULT 'My Kanban Board',
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Add board_id column to existing columns table
ALTER TABLE columns ADD COLUMN IF NOT EXISTS board_id UUID REFERENCES boards(id) ON DELETE CASCADE;

-- 3. Enable RLS for boards table
ALTER TABLE boards ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS policies for boards
CREATE POLICY "Users can view their own boards" ON boards
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own boards" ON boards
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own boards" ON boards
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own boards" ON boards
  FOR DELETE USING (auth.uid() = user_id);

-- 5. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_boards_user_id ON boards(user_id);
CREATE INDEX IF NOT EXISTS idx_columns_board_id ON columns(board_id);

-- 6. Create trigger for boards updated_at
CREATE TRIGGER update_boards_updated_at 
  BEFORE UPDATE ON boards 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- 7. Create default boards for existing users and link their columns
-- This will create a board for each user who has columns and link their columns to it
DO $$
DECLARE
    user_record RECORD;
    new_board_id UUID;
BEGIN
    FOR user_record IN 
        SELECT DISTINCT user_id FROM columns WHERE board_id IS NULL
    LOOP
        -- Create a board for this user
        INSERT INTO boards (title, user_id) 
        VALUES ('My Kanban Board', user_record.user_id)
        RETURNING id INTO new_board_id;
        
        -- Update all their columns to reference this board
        UPDATE columns 
        SET board_id = new_board_id 
        WHERE user_id = user_record.user_id AND board_id IS NULL;
    END LOOP;
END $$;

-- 8. Make board_id NOT NULL after migration (optional, for data integrity)
-- Uncomment the next line if you want to enforce board_id as required
-- ALTER TABLE columns ALTER COLUMN board_id SET NOT NULL;