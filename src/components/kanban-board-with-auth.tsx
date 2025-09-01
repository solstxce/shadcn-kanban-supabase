import {
  MoreHorizontalIcon,
  PenIcon,
  PlusIcon,
  Trash2Icon,
  LogOutIcon,
  UserIcon,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';

import { useJsLoaded } from '@/hooks/use-js-loaded';
import { useAuth } from '@/contexts/AuthContext';
import { DatabaseService } from '@/services/database';
import { EditableTitle } from '@/components/editable-title';
import { ThemeToggle } from '@/components/theme-toggle';
import type { Board, Card as DBCard, Column as DBColumn } from '@/lib/supabase';
import {
  KanbanProvider,
  KanbanBoard,
  KanbanHeader,
  KanbanCards,
  KanbanCard,
} from './dnd-kanban';
import {
  KANBAN_BOARD_CIRCLE_COLORS_MAP,
  KANBAN_BOARD_CIRCLE_COLORS,
  type KanbanBoardCircleColor,
} from '@/lib/kanban-constants';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from '@/components/ui/tooltip';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

// Types for our kanban system that work with both dnd-kit and database
type Card = {
  id: string;
  name: string;  // for dnd-kit compatibility (same as title)
  title: string; // for display
  column: string; // for dnd-kit compatibility (column id)
};

type Column = {
  id: string;
  name: string;  // for dnd-kit compatibility (same as title)
  title: string; // for display
  color: KanbanBoardCircleColor;
};

interface UserHeaderProps {
  board: Board | null;
  onUpdateBoardTitle: (title: string) => void;
}

function UserHeader({ board, onUpdateBoardTitle }: UserHeaderProps) {
  const { user, signOut } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isDropdownOpen && (
        <div className="sm:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-[90]" />
      )}
      
      <div className="sticky top-0 z-50 px-3 py-2 sm:p-4">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between px-3 py-2 sm:px-4 sm:py-3 bg-card/95 backdrop-blur-sm border rounded-lg shadow-sm">
            {/* Left side - Board title */}
            <div className="flex-1 min-w-0 mr-3">
              {board ? (
                <EditableTitle
                  title={board.title}
                  onSave={onUpdateBoardTitle}
                  className="text-lg sm:text-xl md:text-2xl font-semibold truncate"
                  placeholder="Enter board title"
                />
              ) : (
                <h1 className="text-lg sm:text-xl md:text-2xl font-semibold">Loading...</h1>
              )}
            </div>

            {/* Right side - User menu and theme toggle */}
            <div className="flex items-center gap-2">
              <ThemeToggle />
              
              <DropdownMenu onOpenChange={setIsDropdownOpen}>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 px-2 sm:h-9 sm:px-3 gap-2 min-w-0"
                  >
                    <UserIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="hidden sm:inline-block text-sm truncate max-w-24 lg:max-w-32">
                      {user?.email}
                    </span>
                    <span className="sm:hidden text-xs">
                      Account
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="end" 
                  className="w-72 sm:w-48 z-[100] border shadow-2xl bg-card/95 backdrop-blur-md rounded-lg"
                  sideOffset={12}
                  avoidCollisions={true}
                  collisionPadding={20}
                >
                  <div className="p-4 border-b">
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm">My Account</span>
                      <span className="text-xs text-muted-foreground truncate mt-1">
                        {user?.email}
                      </span>
                    </div>
                  </div>
                  <div className="p-2">
                    <DropdownMenuItem 
                      onClick={signOut} 
                      className="text-sm py-3 px-3 rounded-md hover:bg-destructive/10 focus:bg-destructive/10"
                    >
                      <LogOutIcon className="mr-3 h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function AuthKanbanBoard() {
  const { user } = useAuth();
  const [board, setBoard] = useState<Board | null>(null);
  const [columns, setColumns] = useState<Column[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const jsLoaded = useJsLoaded();

  // Load data on mount
  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        setLoading(true);
        
        // Get or create the user's board
        let userBoard = await DatabaseService.getBoard(user.id);
        if (!userBoard) {
          userBoard = await DatabaseService.createBoard({
            title: 'My Kanban Board',
            user_id: user.id,
          });
        }
        setBoard(userBoard);

        // Load columns and cards
        const [dbColumns, dbCards] = await Promise.all([
          DatabaseService.getColumns(userBoard.id),
          DatabaseService.getCards(user.id),
        ]);

        // Transform columns for dnd-kit compatibility
        const transformedColumns: Column[] = dbColumns.map((col: DBColumn) => ({
          id: col.id,
          name: col.title,
          title: col.title,
          color: col.color as KanbanBoardCircleColor,
        }));

        // Transform cards for dnd-kit compatibility
        const transformedCards: Card[] = dbCards.map((card: DBCard) => ({
          id: card.id,
          name: card.title,
          title: card.title,
          column: card.column_id,
        }));

        setColumns(transformedColumns);
        setCards(transformedCards);

        // If no columns exist, create default ones
        if (transformedColumns.length === 0) {
          const defaultColumns = [
            { title: 'To Do', color: 'blue' as KanbanBoardCircleColor },
            { title: 'In Progress', color: 'yellow' as KanbanBoardCircleColor },
            { title: 'Done', color: 'green' as KanbanBoardCircleColor },
          ];

          const createdColumns = [];
          for (let i = 0; i < defaultColumns.length; i++) {
            const newColumn = await DatabaseService.createColumn({
              title: defaultColumns[i].title,
              color: defaultColumns[i].color,
              position: i,
              board_id: userBoard.id,
              user_id: user.id,
            });
            createdColumns.push({
              id: newColumn.id,
              name: newColumn.title,
              title: newColumn.title,
              color: newColumn.color as KanbanBoardCircleColor,
            });
          }
          setColumns(createdColumns);
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  // Handle data changes from drag and drop
  const handleDataChange = async (newCards: Card[]) => {
    setCards(newCards);
    
    // Update positions in database
    try {
      const updatePromises = newCards.map((card) => {
        const cardsInColumn = newCards.filter(c => c.column === card.column);
        const positionInColumn = cardsInColumn.indexOf(card);
        return DatabaseService.updateCard(card.id, {
          column_id: card.column,
          position: positionInColumn,
        });
      });
      await Promise.all(updatePromises);
    } catch (error) {
      console.error('Error updating card positions:', error);
    }
  };

  const handleUpdateBoardTitle = async (title: string) => {
    if (board && title.trim()) {
      try {
        const updatedBoard = await DatabaseService.updateBoard(board.id, { title });
        setBoard(updatedBoard);
      } catch (error) {
        console.error('Error updating board title:', error);
      }
    }
  };

  const handleAddColumn = async (title?: string) => {
    if (title && user && board) {
      try {
        const newColumn = await DatabaseService.createColumn({
          title,
          color: KANBAN_BOARD_CIRCLE_COLORS[columns.length % KANBAN_BOARD_CIRCLE_COLORS.length] ?? 'primary',
          position: columns.length,
          board_id: board.id,
          user_id: user.id,
        });

        setColumns(prev => [
          ...prev,
          {
            id: newColumn.id,
            name: newColumn.title,
            title: newColumn.title,
            color: newColumn.color as KanbanBoardCircleColor,
          },
        ]);
      } catch (error) {
        console.error('Error adding column:', error);
      }
    }
  };

  const handleDeleteColumn = async (columnId: string) => {
    try {
      await DatabaseService.deleteColumn(columnId);
      setColumns(prev => prev.filter(col => col.id !== columnId));
      setCards(prev => prev.filter(card => card.column !== columnId));
    } catch (error) {
      console.error('Error deleting column:', error);
    }
  };

  const handleUpdateColumnTitle = async (columnId: string, title: string) => {
    try {
      await DatabaseService.updateColumn(columnId, { title });
      setColumns(prev =>
        prev.map(col =>
          col.id === columnId ? { ...col, title, name: title } : col
        )
      );
    } catch (error) {
      console.error('Error updating column title:', error);
    }
  };

  const handleAddCard = async (columnId: string, cardContent: string) => {
    if (!user) return;

    try {
      const cardsInColumn = cards.filter(card => card.column === columnId);
      const newCard = await DatabaseService.createCard({
        title: cardContent,
        column_id: columnId,
        position: cardsInColumn.length,
        user_id: user.id,
      });

      setCards(prev => [
        ...prev,
        {
          id: newCard.id,
          name: newCard.title,
          title: newCard.title,
          column: columnId,
        },
      ]);
    } catch (error) {
      console.error('Error adding card:', error);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    try {
      await DatabaseService.deleteCard(cardId);
      setCards(prev => prev.filter(card => card.id !== cardId));
    } catch (error) {
      console.error('Error deleting card:', error);
    }
  };

  const handleUpdateCardTitle = async (cardId: string, cardTitle: string) => {
    try {
      await DatabaseService.updateCard(cardId, { title: cardTitle });
      setCards(prev =>
        prev.map(card =>
          card.id === cardId
            ? { ...card, title: cardTitle, name: cardTitle }
            : card
        )
      );
    } catch (error) {
      console.error('Error updating card title:', error);
    }
  };

  if (loading || !jsLoaded) {
    return (
      <div className="min-h-screen bg-background">
        <UserHeader board={board} onUpdateBoardTitle={handleUpdateBoardTitle} />
        <div className="px-2 sm:px-4 md:px-6">
          <div className="overflow-x-auto">
            <div className="flex gap-4 pb-4 min-w-max">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="w-80 h-96 flex-shrink-0" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background">
        <UserHeader board={board} onUpdateBoardTitle={handleUpdateBoardTitle} />
        
        <div className="px-2 sm:px-4 md:px-6">
          <div className="overflow-x-auto">
            <div className="pb-4 min-w-max">
              <KanbanProvider
                columns={columns}
                data={cards}
                onDataChange={handleDataChange}
                className="flex gap-4 min-w-max"
              >
                {(column) => (
                  <KanbanBoard key={column.id} id={column.id} className="w-80 flex-shrink-0">
                    <KanbanHeader className="flex items-center justify-between px-3 py-2 border-b">
                      <ColumnTitleHeader
                        column={column}
                        onUpdateColumnTitle={handleUpdateColumnTitle}
                        onDeleteColumn={handleDeleteColumn}
                      />
                    </KanbanHeader>
                    
                    <KanbanCards id={column.id} className="flex-1 min-h-0">
                      {(card) => (
                        <KanbanCard key={card.id} id={card.id} name={card.name} column={card.column}>
                          <CardContent
                            card={card as Card}
                            onUpdateCardTitle={handleUpdateCardTitle}
                            onDeleteCard={handleDeleteCard}
                          />
                        </KanbanCard>
                      )}
                    </KanbanCards>

                    <div className="p-2 border-t">
                      <NewCardForm
                        columnId={column.id}
                        onAddCard={handleAddCard}
                      />
                    </div>
                  </KanbanBoard>
                )}
              </KanbanProvider>
              
              <div className="inline-block ml-4">
                <NewColumnForm onAddColumn={handleAddColumn} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

// Color circle component
function ColorCircle({
  color = 'primary',
  className,
}: {
  color?: KanbanBoardCircleColor;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'mr-2 size-2 rounded-full',
        KANBAN_BOARD_CIRCLE_COLORS_MAP[color],
        className,
      )}
    />
  );
}

// Column title component
function ColumnTitleHeader({
  column,
  onUpdateColumnTitle,
  onDeleteColumn,
}: {
  column: Column;
  onUpdateColumnTitle: (columnId: string, title: string) => void;
  onDeleteColumn: (columnId: string) => void;
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const columnTitle = formData.get('columnTitle') as string;
    onUpdateColumnTitle(column.id, columnTitle);
    setIsEditingTitle(false);
  }

  if (isEditingTitle) {
    return (
      <form className="w-full" onSubmit={handleSubmit}>
        <Input
          aria-label="Column title"
          autoFocus
          defaultValue={column.title}
          name="columnTitle"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setIsEditingTitle(false);
            }
          }}
          onBlur={() => setIsEditingTitle(false)}
          required
          className="text-sm font-medium"
        />
      </form>
    );
  }

  return (
    <>
      <h2 className="text-muted-foreground inline-flex items-center text-sm font-medium">
        <ColorCircle color={column.color} />
        {column.title}
      </h2>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-6 text-muted-foreground">
            <MoreHorizontalIcon className="size-4" />
            <span className="sr-only">More options for {column.title}</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Column</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setIsEditingTitle(true)}>
              <PenIcon className="size-4" />
              Edit Details
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => onDeleteColumn(column.id)}
            >
              <Trash2Icon className="size-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

// Card component
function CardContent({
  card,
  onUpdateCardTitle,
  onDeleteCard,
}: {
  card: Card;
  onUpdateCardTitle: (cardId: string, cardTitle: string) => void;
  onDeleteCard: (cardId: string) => void;
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const cardTitle = formData.get('cardTitle') as string;
    onUpdateCardTitle(card.id, cardTitle);
    setIsEditingTitle(false);
  }

  if (isEditingTitle) {
    return (
      <form onSubmit={handleSubmit}>
        <Textarea
          aria-label="Edit card title"
          autoFocus
          defaultValue={card.title}
          name="cardTitle"
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
            if (event.key === 'Escape') {
              setIsEditingTitle(false);
            }
          }}
          onBlur={() => setIsEditingTitle(false)}
          placeholder="Edit card title ..."
          required
          className="min-h-min resize-none text-sm"
        />
      </form>
    );
  }

  return (
    <div className="group relative">
      <div onClick={() => setIsEditingTitle(true)} className="cursor-pointer">
        <p className="text-sm leading-5 whitespace-pre-wrap">{card.title}</p>
      </div>
      
      <div className="absolute top-1 right-1 z-40 hidden items-center group-hover:flex">
        <Button
          variant="ghost"
          size="icon"
          className="size-5 text-destructive"
          onClick={() => onDeleteCard(card.id)}
        >
          <Trash2Icon className="size-3" />
          <span className="sr-only">Delete card</span>
        </Button>
      </div>
    </div>
  );
}

// New card component
function NewCardForm({
  columnId,
  onAddCard,
}: {
  columnId: string;
  onAddCard: (columnId: string, cardContent: string) => void;
}) {
  const [cardContent, setCardContent] = useState('');
  const [showNewCardForm, setShowNewCardForm] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onAddCard(columnId, cardContent.trim());
    setCardContent('');
    setShowNewCardForm(false);
  }

  function handleCancel() {
    setCardContent('');
    setShowNewCardForm(false);
  }

  if (showNewCardForm) {
    return (
      <form onSubmit={handleSubmit}>
        <Textarea
          aria-label="New card content"
          autoFocus
          value={cardContent}
          onChange={(e) => setCardContent(e.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
            if (event.key === 'Escape') {
              handleCancel();
            }
          }}
          onBlur={handleCancel}
          placeholder="New card ..."
          required
          className="mb-2 min-h-min resize-none text-sm"
        />
        <div className="flex gap-2">
          <Button size="sm" type="submit">
            Add
          </Button>
          <Button size="sm" variant="outline" type="button" onClick={handleCancel}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="w-full justify-start text-sm"
      onClick={() => setShowNewCardForm(true)}
    >
      <PlusIcon className="size-4" />
      New card
    </Button>
  );
}

// New column component
function NewColumnForm({
  onAddColumn,
}: {
  onAddColumn: (columnTitle?: string) => void;
}) {
  const [showEditor, setShowEditor] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const columnTitle = formData.get('columnTitle') as string;
    onAddColumn(columnTitle);
    setShowEditor(false);
  }

  function handleCancel() {
    setShowEditor(false);
  }

  if (showEditor) {
    return (
      <div className="w-80 flex-shrink-0 rounded-lg border p-3">
        <form onSubmit={handleSubmit}>
          <Input
            aria-label="Column title"
            autoFocus
            name="columnTitle"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                handleCancel();
              }
            }}
            onBlur={handleCancel}
            placeholder="New column title ..."
            required
            className="mb-3"
          />
          <div className="flex gap-2">
            <Button size="sm" type="submit">
              Add
            </Button>
            <Button size="sm" variant="outline" type="button" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" onClick={() => setShowEditor(true)} className="w-80">
          <PlusIcon className="size-4" />
          <span className="ml-2">Add column</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>Add a new column to the board</TooltipContent>
    </Tooltip>
  );
}