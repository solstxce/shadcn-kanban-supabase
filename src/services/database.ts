import { supabase } from '@/lib/supabase'
import type { Card, Column, Board } from '@/lib/supabase'

export class DatabaseService {
  // Boards
  static async getBoard(userId: string): Promise<Board | null> {
    const { data, error } = await supabase
      .from('boards')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error && error.code !== 'PGRST116') throw error // PGRST116 is "not found"
    return data
  }

  static async createBoard(board: Omit<Board, 'id' | 'created_at' | 'updated_at'>): Promise<Board> {
    const { data, error } = await supabase
      .from('boards')
      .insert([board])
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async updateBoard(id: string, updates: Partial<Board>): Promise<Board> {
    const { data, error } = await supabase
      .from('boards')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Columns
  static async getColumns(boardId: string): Promise<Column[]> {
    const { data, error } = await supabase
      .from('columns')
      .select('*')
      .eq('board_id', boardId)
      .order('position')

    if (error) throw error
    return data || []
  }

  static async createColumn(column: Omit<Column, 'id' | 'created_at' | 'updated_at'>): Promise<Column> {
    const { data, error } = await supabase
      .from('columns')
      .insert([column])
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async updateColumn(id: string, updates: Partial<Column>): Promise<Column> {
    const { data, error } = await supabase
      .from('columns')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async deleteColumn(id: string): Promise<void> {
    // First delete all cards in this column
    await supabase.from('cards').delete().eq('column_id', id)
    
    // Then delete the column
    const { error } = await supabase.from('columns').delete().eq('id', id)
    if (error) throw error
  }

  // Cards
  static async getCards(userId: string): Promise<Card[]> {
    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .eq('user_id', userId)
      .order('position')

    if (error) throw error
    return data || []
  }

  static async createCard(card: Omit<Card, 'id' | 'created_at' | 'updated_at'>): Promise<Card> {
    const { data, error } = await supabase
      .from('cards')
      .insert([card])
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async updateCard(id: string, updates: Partial<Card>): Promise<Card> {
    const { data, error } = await supabase
      .from('cards')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async deleteCard(id: string): Promise<void> {
    const { error } = await supabase.from('cards').delete().eq('id', id)
    if (error) throw error
  }

  static async moveCard(cardId: string, newColumnId: string, newPosition: number): Promise<void> {
    const { error } = await supabase
      .from('cards')
      .update({ 
        column_id: newColumnId, 
        position: newPosition,
        updated_at: new Date().toISOString()
      })
      .eq('id', cardId)

    if (error) throw error
  }

  // Reorder positions
  static async reorderColumns(columns: { id: string; position: number }[]): Promise<void> {
    const updates = columns.map(col => ({ 
      id: col.id, 
      position: col.position,
      updated_at: new Date().toISOString()
    }))

    for (const update of updates) {
      await supabase
        .from('columns')
        .update({ position: update.position, updated_at: update.updated_at })
        .eq('id', update.id)
    }
  }

  static async reorderCards(cards: { id: string; position: number; column_id: string }[]): Promise<void> {
    const updates = cards.map(card => ({ 
      id: card.id, 
      position: card.position,
      column_id: card.column_id,
      updated_at: new Date().toISOString()
    }))

    for (const update of updates) {
      await supabase
        .from('cards')
        .update({ 
          position: update.position, 
          column_id: update.column_id,
          updated_at: update.updated_at 
        })
        .eq('id', update.id)
    }
  }
}