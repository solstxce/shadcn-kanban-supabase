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
import { ColumnSelector } from '@/components/column-selector';
import type { Board } from '@/lib/supabase';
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

  return (
    <div className="sticky top-0 z-50 p-2 sm:p-3 md:p-4">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between p-2 sm:p-3 md:p-4 bg-card/80 backdrop-blur-lg border rounded-xl shadow-lg">
          {/* Left side - Board title */}
          <div className="flex-1 min-w-0 mr-2">
            {board ? (
              <EditableTitle
                title={board.title}
                onSave={onUpdateBoardTitle}
                className="text-base sm:text-lg md:text-xl font-semibold truncate"
                placeholder="Enter board title"
              />
            ) : (
              <h1 className="text-base sm:text-lg md:text-xl font-semibold">Loading...</h1>
            )}
          </div>
          
          {/* Right side - User actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* User email - hidden on small screens */}
            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
              <UserIcon className="h-4 w-4" />
              <span className="max-w-[150px] lg:max-w-none truncate">{user?.email}</span>
            </div>
            
            <ThemeToggle />
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={signOut}
              className="gap-1 text-xs sm:text-sm h-8 sm:h-9"
            >
              <LogOutIcon className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MyKanbanBoard() {
  const { user } = useAuth();
  const [board, setBoard] = useState<Board | null>(null);
  const [columns, setColumns] = useState<Column[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Column selector state
  const [columnSelectorOpen, setColumnSelectorOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<{ card: Card; currentColumnId: string } | null>(null);

  // Scroll to the right when a new column is added.
  const scrollContainerReference = useRef<HTMLDivElement>(null);

  function scrollRight() {
    if (scrollContainerReference.current) {
      scrollContainerReference.current.scrollLeft =
        scrollContainerReference.current.scrollWidth;
    }
  }

  // Load data from Supabase
  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        // Get or create board
        let userBoard = await DatabaseService.getBoard(user.id);
        if (!userBoard) {
          userBoard = await DatabaseService.createBoard({
            title: 'My Kanban Board',
            user_id: user.id,
          });
        }
        setBoard(userBoard);

        const [dbColumns, dbCards] = await Promise.all([
          DatabaseService.getColumns(userBoard.id),
          DatabaseService.getCards(user.id),
        ]);

        // Group cards by column
        const cardsByColumn = dbCards.reduce((acc, card) => {
          if (!acc[card.column_id]) acc[card.column_id] = [];
          acc[card.column_id].push({
            id: card.id,
            title: card.title,
          });
          return acc;
        }, {} as Record<string, Card[]>);

        // Transform to local format
        const transformedColumns: Column[] = dbColumns.map((col) => ({
          id: col.id,
          title: col.title,
          color: col.color as KanbanBoardCircleColor,
          items: cardsByColumn[col.id] || [],
        }));

        setColumns(transformedColumns);
      } catch (error) {
        console.error('Error loading data:', error);
        // Fallback to default data if there's an error
        setColumns([
          {
            id: 'default-backlog',
            title: 'Backlog',
            color: 'primary',
            items: [
              { id: 'default-1', title: 'Add your first task!' },
            ],
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  /*
  Board logic
  */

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

  /*
  Column logic
  */

  const handleAddColumn = async (title?: string) => {
    if (title && user && board) {
      try {
        const newColumn = await DatabaseService.createColumn({
          title,
          color: KANBAN_BOARD_CIRCLE_COLORS[columns.length] ?? 'primary',
          position: columns.length,
          board_id: board.id,
          user_id: user.id,
        });

        flushSync(() => {
          setColumns(previousColumns => [
            ...previousColumns,
            {
              id: newColumn.id,
              title: newColumn.title,
              color: newColumn.color as KanbanBoardCircleColor,
              items: [],
            },
          ]);
        });
      } catch (error) {
        console.error('Error adding column:', error);
      }
    }

    scrollRight();
  };

  function handleDeleteColumn(columnId: string) {
    DatabaseService.deleteColumn(columnId).then(() => {
      flushSync(() => {
        setColumns(previousColumns =>
          previousColumns.filter(column => column.id !== columnId),
        );
      });
      scrollRight();
    }).catch(console.error);
  }

  function handleUpdateColumnTitle(columnId: string, title: string) {
    DatabaseService.updateColumn(columnId, { title }).then(() => {
      setColumns(previousColumns =>
        previousColumns.map(column =>
          column.id === columnId ? { ...column, title } : column,
        ),
      );
    }).catch(console.error);
  }

  /*
  Card logic
  */

  function handleAddCard(columnId: string, cardContent: string) {
    if (!user) return;

    const column = columns.find(col => col.id === columnId);
    if (!column) return;

    DatabaseService.createCard({
      title: cardContent,
      column_id: columnId,
      position: column.items.length,
      user_id: user.id,
    }).then((newCard) => {
      setColumns(previousColumns =>
        previousColumns.map(column =>
          column.id === columnId
            ? {
                ...column,
                items: [...column.items, { id: newCard.id, title: cardContent }],
              }
            : column,
        ),
      );
    }).catch(console.error);
  }

  function handleDeleteCard(cardId: string) {
    DatabaseService.deleteCard(cardId).then(() => {
      setColumns(previousColumns =>
        previousColumns.map(column =>
          column.items.some(card => card.id === cardId)
            ? { ...column, items: column.items.filter(({ id }) => id !== cardId) }
            : column,
        ),
      );
    }).catch(console.error);
  }

  function handleMoveCardToColumn(columnId: string, index: number, card: Card) {
    DatabaseService.moveCard(card.id, columnId, index).then(() => {
      setColumns(previousColumns =>
        previousColumns.map(column => {
          if (column.id === columnId) {
            // Remove the card from the column (if it exists) before reinserting it.
            const updatedItems = column.items.filter(({ id }) => id !== card.id);
            return {
              ...column,
              items: [
                // Items before the insertion index.
                ...updatedItems.slice(0, index),
                // Insert the card.
                card,
                // Items after the insertion index.
                ...updatedItems.slice(index),
              ],
            };
          } else {
            // Remove the card from other columns.
            return {
              ...column,
              items: column.items.filter(({ id }) => id !== card.id),
            };
          }
        }),
      );
    }).catch(console.error);
  }

  // Column selector handlers
  function handleCardPressHold(card: Card, currentColumnId: string) {
    console.log('Press hold triggered for card:', card, 'in column:', currentColumnId);
    setSelectedCard({ card, currentColumnId });
    setColumnSelectorOpen(true);
  }

  function handleColumnSelect(columnId: string) {
    if (selectedCard) {
      // Move card to the beginning of the selected column
      handleMoveCardToColumn(columnId, 0, selectedCard.card);
    }
    setColumnSelectorOpen(false);
    setSelectedCard(null);
  }

  function handleColumnSelectorClose() {
    setColumnSelectorOpen(false);
    setSelectedCard(null);
  }

  function handleUpdateCardTitle(cardId: string, cardTitle: string) {
    DatabaseService.updateCard(cardId, { title: cardTitle }).then(() => {
      setColumns(previousColumns =>
        previousColumns.map(column =>
          column.items.some(card => card.id === cardId)
            ? {
                ...column,
                items: column.items.map(card =>
                  card.id === cardId ? { ...card, title: cardTitle } : card,
                ),
              }
            : column,
        ),
      );
    }).catch(console.error);
  }

  /*
  Moving cards with the keyboard.
  */
  const [activeCardId, setActiveCardId] = useState<string>('');
  const originalCardPositionReference = useRef<{
    columnId: string;
    cardIndex: number;
  } | null>(null);
  const { onDragStart, onDragEnd, onDragCancel, onDragOver } = useDndEvents();

  // This helper returns the appropriate overId after a card is placed.
  // If there's another card below, return that card's id, otherwise return the column's id.
  function getOverId(column: Column, cardIndex: number): string {
    if (cardIndex < column.items.length - 1) {
      return column.items[cardIndex + 1].id;
    }

    return column.id;
  }

  // Find column and index for a given card.
  function findCardPosition(cardId: string): {
    columnIndex: number;
    cardIndex: number;
  } {
    for (const [columnIndex, column] of columns.entries()) {
      const cardIndex = column.items.findIndex(c => c.id === cardId);

      if (cardIndex !== -1) {
        return { columnIndex, cardIndex };
      }
    }

    return { columnIndex: -1, cardIndex: -1 };
  }

  function moveActiveCard(
    cardId: string,
    direction: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown',
  ) {
    const { columnIndex, cardIndex } = findCardPosition(cardId);
    if (columnIndex === -1 || cardIndex === -1) return;

    const card = columns[columnIndex].items[cardIndex];

    let newColumnIndex = columnIndex;
    let newCardIndex = cardIndex;

    switch (direction) {
      case 'ArrowUp': {
        newCardIndex = Math.max(cardIndex - 1, 0);

        break;
      }
      case 'ArrowDown': {
        newCardIndex = Math.min(
          cardIndex + 1,
          columns[columnIndex].items.length - 1,
        );

        break;
      }
      case 'ArrowLeft': {
        newColumnIndex = Math.max(columnIndex - 1, 0);
        // Keep same cardIndex if possible, or if out of range, insert at end
        newCardIndex = Math.min(
          newCardIndex,
          columns[newColumnIndex].items.length,
        );

        break;
      }
      case 'ArrowRight': {
        newColumnIndex = Math.min(columnIndex + 1, columns.length - 1);
        newCardIndex = Math.min(
          newCardIndex,
          columns[newColumnIndex].items.length,
        );

        break;
      }
    }

    // Perform state update in flushSync to ensure immediate state update.
    flushSync(() => {
      handleMoveCardToColumn(columns[newColumnIndex].id, newCardIndex, card);
    });

    // Find the card's new position and announce it.
    const { columnIndex: updatedColumnIndex, cardIndex: updatedCardIndex } =
      findCardPosition(cardId);
    const overId = getOverId(columns[updatedColumnIndex], updatedCardIndex);

    onDragOver(cardId, overId);
  }

  function handleCardKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    cardId: string,
  ) {
    const { key } = event;

    if (activeCardId === '' && key === ' ') {
      // Pick up the card.
      event.preventDefault();
      setActiveCardId(cardId);
      onDragStart(cardId);

      const { columnIndex, cardIndex } = findCardPosition(cardId);
      originalCardPositionReference.current =
        columnIndex !== -1 && cardIndex !== -1
          ? { columnId: columns[columnIndex].id, cardIndex }
          : null;
    } else if (activeCardId === cardId) {
      // Card is already active.
      if (key === ' ' || key === 'Enter') {
        event.preventDefault();
        // Drop the card.
        flushSync(() => {
          setActiveCardId('');
        });

        const { columnIndex, cardIndex } = findCardPosition(cardId);
        if (columnIndex !== -1 && cardIndex !== -1) {
          const overId = getOverId(columns[columnIndex], cardIndex);
          onDragEnd(cardId, overId);
        } else {
          // If we somehow can't find the card, just call onDragEnd with cardId.
          onDragEnd(cardId);
        }

        originalCardPositionReference.current = null;
      } else if (key === 'Escape') {
        event.preventDefault();

        // Cancel the drag.
        if (originalCardPositionReference.current) {
          const { columnId, cardIndex } = originalCardPositionReference.current;
          const {
            columnIndex: currentColumnIndex,
            cardIndex: currentCardIndex,
          } = findCardPosition(cardId);

          // Revert card only if it moved.
          if (
            currentColumnIndex !== -1 &&
            (columnId !== columns[currentColumnIndex].id ||
              cardIndex !== currentCardIndex)
          ) {
            const card = columns[currentColumnIndex].items[currentCardIndex];
            flushSync(() => {
              handleMoveCardToColumn(columnId, cardIndex, card);
            });
          }
        }

        onDragCancel(cardId);
        originalCardPositionReference.current = null;

        setActiveCardId('');
      } else if (
        key === 'ArrowLeft' ||
        key === 'ArrowRight' ||
        key === 'ArrowUp' ||
        key === 'ArrowDown'
      ) {
        event.preventDefault();
        moveActiveCard(cardId, key);
        // onDragOver is called inside moveActiveCard after placement.
      }
    }
  }

  function handleCardBlur() {
    setActiveCardId('');
  }

  const jsLoaded = useJsLoaded();

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <UserHeader board={board} onUpdateBoardTitle={handleUpdateBoardTitle} />
        <div className="px-3 md:px-4 pb-4">
          <div className="mx-auto max-w-7xl">
            <div className="flex gap-3 md:gap-4 overflow-x-auto pb-4">
              {[1, 2, 3].map((i) => (
                <KanbanBoardColumnSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <UserHeader board={board} onUpdateBoardTitle={handleUpdateBoardTitle} />
      <div className="px-1 sm:px-3 md:px-4 pb-4">
        <div className="mx-auto max-w-7xl">
          <KanbanBoard ref={scrollContainerReference}>
            {columns.map(column =>
              jsLoaded ? (
                <MyKanbanBoardColumn
                  activeCardId={activeCardId}
                  column={column}
                  key={column.id}
                  onAddCard={handleAddCard}
                  onCardBlur={handleCardBlur}
                  onCardKeyDown={handleCardKeyDown}
                  onDeleteCard={handleDeleteCard}
                  onDeleteColumn={handleDeleteColumn}
                  onMoveCardToColumn={handleMoveCardToColumn}
                  onUpdateCardTitle={handleUpdateCardTitle}
                  onUpdateColumnTitle={handleUpdateColumnTitle}
                  onCardPressHold={handleCardPressHold}
                />
              ) : (
                <KanbanBoardColumnSkeleton key={column.id} />
              ),
            )}

            {/* Add a new column */}
            {jsLoaded ? (
              <MyNewKanbanBoardColumn onAddColumn={handleAddColumn} />
            ) : (
              <Skeleton className="h-9 w-10.5 flex-shrink-0" />
            )}

            <KanbanBoardExtraMargin />
          </KanbanBoard>
        </div>
      </div>
      
      {/* Column Selector Modal */}
      <ColumnSelector
        isOpen={columnSelectorOpen}
        onClose={handleColumnSelectorClose}
        onSelect={handleColumnSelect}
        columns={columns.map(col => ({
          id: col.id,
          title: col.title,
          color: col.color === 'primary' ? '#3b82f6' : 
                 col.color === 'red' ? '#ef4444' :
                 col.color === 'yellow' ? '#eab308' :
                 col.color === 'green' ? '#22c55e' :
                 col.color === 'blue' ? '#3b82f6' :
                 col.color === 'purple' ? '#a855f7' :
                 col.color === 'pink' ? '#ec4899' :
                 col.color === 'cyan' ? '#06b6d4' :
                 col.color === 'indigo' ? '#6366f1' :
                 col.color === 'violet' ? '#8b5cf6' :
                 col.color === 'gray' ? '#6b7280' : '#3b82f6'
        }))}
        currentColumnId={selectedCard?.currentColumnId}
        cardTitle={selectedCard?.card.title}
      />
    </div>
  );
}

function MyKanbanBoardColumn({
  activeCardId,
  column,
  onAddCard,
  onCardBlur,
  onCardKeyDown,
  onDeleteCard,
  onDeleteColumn,
  onMoveCardToColumn,
  onUpdateCardTitle,
  onUpdateColumnTitle,
  onCardPressHold,
}: {
  activeCardId: string;
  column: Column;
  onAddCard: (columnId: string, cardContent: string) => void;
  onCardBlur: () => void;
  onCardKeyDown: (
    event: KeyboardEvent<HTMLButtonElement>,
    cardId: string,
  ) => void;
  onDeleteCard: (cardId: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onMoveCardToColumn: (columnId: string, index: number, card: Card) => void;
  onUpdateCardTitle: (cardId: string, cardTitle: string) => void;
  onUpdateColumnTitle: (columnId: string, columnTitle: string) => void;
  onCardPressHold?: (card: Card, currentColumnId: string) => void;
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const listReference = useRef<HTMLUListElement>(null);
  const moreOptionsButtonReference = useRef<HTMLButtonElement>(null);
  const { onDragCancel, onDragEnd } = useDndEvents();

  function scrollList() {
    if (listReference.current) {
      listReference.current.scrollTop = listReference.current.scrollHeight;
    }
  }

  function closeDropdownMenu() {
    flushSync(() => {
      setIsEditingTitle(false);
    });

    moreOptionsButtonReference.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const columnTitle = formData.get('columnTitle') as string;
    onUpdateColumnTitle(column.id, columnTitle);
    closeDropdownMenu();
  }

  function handleDropOverColumn(dataTransferData: string) {
    const card = JSON.parse(dataTransferData) as Card;
    onMoveCardToColumn(column.id, 0, card);
  }

  function handleDropOverListItem(cardId: string) {
    return (
      dataTransferData: string,
      dropDirection: KanbanBoardDropDirection,
    ) => {
      const card = JSON.parse(dataTransferData) as Card;
      const cardIndex = column.items.findIndex(({ id }) => id === cardId);
      const currentCardIndex = column.items.findIndex(
        ({ id }) => id === card.id,
      );

      const baseIndex = dropDirection === 'top' ? cardIndex : cardIndex + 1;
      const targetIndex =
        currentCardIndex !== -1 && currentCardIndex < baseIndex
          ? baseIndex - 1
          : baseIndex;

      // Safety check to ensure targetIndex is within bounds
      const safeTargetIndex = Math.max(
        0,
        Math.min(targetIndex, column.items.length),
      );
      const overCard = column.items[safeTargetIndex];

      if (card.id === overCard?.id) {
        onDragCancel(card.id);
      } else {
        onMoveCardToColumn(column.id, safeTargetIndex, card);
        onDragEnd(card.id, overCard?.id || column.id);
      }
    };
  }

  return (
    <KanbanBoardColumn
      columnId={column.id}
      key={column.id}
      onDropOverColumn={handleDropOverColumn}
    >
      <KanbanBoardColumnHeader>
        {isEditingTitle ? (
          <form
            className="w-full"
            onSubmit={handleSubmit}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                closeDropdownMenu();
              }
            }}
          >
            <Input
              aria-label="Column title"
              autoFocus
              defaultValue={column.title}
              name="columnTitle"
              onKeyDown={event => {
                if (event.key === 'Escape') {
                  closeDropdownMenu();
                }
              }}
              required
            />
          </form>
        ) : (
          <>
            <KanbanBoardColumnTitle columnId={column.id}>
              <KanbanColorCircle color={column.color} />
              {column.title}
            </KanbanBoardColumnTitle>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <KanbanBoardColumnIconButton ref={moreOptionsButtonReference}>
                  <MoreHorizontalIcon />

                  <span className="sr-only">
                    More options for {column.title}
                  </span>
                </KanbanBoardColumnIconButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Column</DropdownMenuLabel>

                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => setIsEditingTitle(true)}>
                    <PenIcon />
                    Edit Details
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={() => onDeleteColumn(column.id)}
                  >
                    <Trash2Icon />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </KanbanBoardColumnHeader>

      <KanbanBoardColumnList ref={listReference}>
        {column.items.map(card => (
          <KanbanBoardColumnListItem
            cardId={card.id}
            key={card.id}
            onDropOverListItem={handleDropOverListItem(card.id)}
          >
            <MyKanbanBoardCard
              card={card}
              isActive={activeCardId === card.id}
              onCardBlur={onCardBlur}
              onCardKeyDown={onCardKeyDown}
              onDeleteCard={onDeleteCard}
              onUpdateCardTitle={onUpdateCardTitle}
              onCardPressHold={() => onCardPressHold?.(card, column.id)}
            />
          </KanbanBoardColumnListItem>
        ))}
      </KanbanBoardColumnList>

      <MyNewKanbanBoardCard
        column={column}
        onAddCard={onAddCard}
        scrollList={scrollList}
      />
    </KanbanBoardColumn>
  );
}

function MyKanbanBoardCard({
  card,
  isActive,
  onCardBlur,
  onCardKeyDown,
  onDeleteCard,
  onUpdateCardTitle,
  onCardPressHold,
}: {
  card: Card;
  isActive: boolean;
  onCardBlur: () => void;
  onCardKeyDown: (
    event: KeyboardEvent<HTMLButtonElement>,
    cardId: string,
  ) => void;
  onDeleteCard: (cardId: string) => void;
  onUpdateCardTitle: (cardId: string, cardTitle: string) => void;
  onCardPressHold?: () => void;
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const kanbanBoardCardReference = useRef<HTMLButtonElement>(null);
  // This ref tracks the previous `isActive` state. It is used to refocus the
  // card after it was discarded with the keyboard.
  const previousIsActiveReference = useRef(isActive);
  // This ref tracks if the card was cancelled via Escape.
  const wasCancelledReference = useRef(false);

  // Press and hold functionality for mobile
  const pressHold = usePressHold({
    onPressHold: () => {
      console.log('Press hold detected, triggering modal');
      onCardPressHold?.();
    },
    holdDuration: 500, // 500ms hold duration
  });

  // Temporary: Add double-click as fallback for testing
  const handleDoubleClick = () => {
    console.log('Double click detected, triggering modal as fallback');
    onCardPressHold?.();
  };

  useEffect(() => {
    // Maintain focus after the card is picked up and moved.
    if (isActive && !isEditingTitle) {
      kanbanBoardCardReference.current?.focus();
    }

    // Refocus the card after it was discarded with the keyboard.
    if (
      !isActive &&
      previousIsActiveReference.current &&
      wasCancelledReference.current
    ) {
      kanbanBoardCardReference.current?.focus();
      wasCancelledReference.current = false;
    }

    previousIsActiveReference.current = isActive;
  }, [isActive, isEditingTitle]);

  function handleBlur() {
    flushSync(() => {
      setIsEditingTitle(false);
    });

    kanbanBoardCardReference.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const cardTitle = formData.get('cardTitle') as string;
    onUpdateCardTitle(card.id, cardTitle);
    handleBlur();
  }

  return isEditingTitle ? (
    <form onBlur={handleBlur} onSubmit={handleSubmit}>
      <KanbanBoardCardTextarea
        aria-label="Edit card title"
        autoFocus
        defaultValue={card.title}
        name="cardTitle"
        onFocus={event => event.target.select()}
        onInput={event => {
          const input = event.currentTarget as HTMLTextAreaElement;
          if (/\S/.test(input.value)) {
            // Clear the error message if input is valid
            input.setCustomValidity('');
          } else {
            input.setCustomValidity(
              'Card content cannot be empty or just whitespace.',
            );
          }
        }}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }

          if (event.key === 'Escape') {
            handleBlur();
          }
        }}
        placeholder="Edit card title ..."
        required
      />
    </form>
  ) : (
    <KanbanBoardCard
      data={card}
      isActive={isActive}
      onBlur={onCardBlur}
      onClick={() => setIsEditingTitle(true)}
      onDoubleClick={handleDoubleClick}
      onKeyDown={event => {
        if (event.key === ' ') {
          // Prevent the button "click" action on space because that should
          // be used to pick up and move the card using the keyboard.
          event.preventDefault();
        }

        if (event.key === 'Escape') {
          // Mark that this card was cancelled.
          wasCancelledReference.current = true;
        }

        onCardKeyDown(event, card.id);
      }}
      onTouchStart={(event) => {
        console.log('Touch start event on card');
        pressHold.handleTouchStart(event.nativeEvent, card, kanbanBoardCardReference.current || undefined);
      }}
      onTouchMove={(event) => {
        pressHold.handleTouchMove(event.nativeEvent);
      }}
      onTouchEnd={(event) => {
        pressHold.handleTouchEnd(event.nativeEvent);
      }}
      onTouchCancel={() => {
        pressHold.handleTouchCancel();
      }}
      ref={kanbanBoardCardReference}
    >
      <KanbanBoardCardDescription>{card.title}</KanbanBoardCardDescription>
      <KanbanBoardCardButtonGroup disabled={isActive}>
        <KanbanBoardCardButton
          className="text-destructive"
          onClick={() => onDeleteCard(card.id)}
          tooltip="Delete card"
        >
          <Trash2Icon />

          <span className="sr-only">Delete card</span>
        </KanbanBoardCardButton>
      </KanbanBoardCardButtonGroup>
    </KanbanBoardCard>
  );
}

function MyNewKanbanBoardCard({
  column,
  onAddCard,
  scrollList,
}: {
  column: Column;
  onAddCard: (columnId: string, cardContent: string) => void;
  scrollList: () => void;
}) {
  const [cardContent, setCardContent] = useState('');
  const newCardButtonReference = useRef<HTMLButtonElement>(null);
  const submitButtonReference = useRef<HTMLButtonElement>(null);
  const [showNewCardForm, setShowNewCardForm] = useState(false);

  function handleAddCardClick() {
    flushSync(() => {
      setShowNewCardForm(true);
    });

    scrollList();
  }

  function handleCancelClick() {
    flushSync(() => {
      setShowNewCardForm(false);
      setCardContent('');
    });

    newCardButtonReference.current?.focus();
  }

  function handleInputChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setCardContent(event.currentTarget.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    flushSync(() => {
      onAddCard(column.id, cardContent.trim());
      setCardContent('');
    });

    scrollList();
  }

  return showNewCardForm ? (
    <>
      <form
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            handleCancelClick();
          }
        }}
        onSubmit={handleSubmit}
      >
        <div className={kanbanBoardColumnListItemClassNames}>
          <KanbanBoardCardTextarea
            aria-label="New card content"
            autoFocus
            name="cardContent"
            onChange={handleInputChange}
            onInput={event => {
              const input = event.currentTarget as HTMLTextAreaElement;
              if (/\S/.test(input.value)) {
                // Clear the error message if input is valid
                input.setCustomValidity('');
              } else {
                input.setCustomValidity(
                  'Card content cannot be empty or just whitespace.',
                );
              }
            }}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                submitButtonReference.current?.click();
              }

              if (event.key === 'Escape') {
                handleCancelClick();
              }
            }}
            placeholder="New post ..."
            required
            value={cardContent}
          />
        </div>

        <KanbanBoardColumnFooter>
          <Button ref={submitButtonReference} size="sm" type="submit">
            Add
          </Button>

          <Button
            onClick={handleCancelClick}
            size="sm"
            variant="outline"
            type="button"
          >
            Cancel
          </Button>
        </KanbanBoardColumnFooter>
      </form>
    </>
  ) : (
    <KanbanBoardColumnFooter>
      <KanbanBoardColumnButton
        onClick={handleAddCardClick}
        ref={newCardButtonReference}
      >
        <PlusIcon />

        <span aria-hidden>New card</span>

        <span className="sr-only">Add new card to {column.title}</span>
      </KanbanBoardColumnButton>
    </KanbanBoardColumnFooter>
  );
}

function MyNewKanbanBoardColumn({
  onAddColumn,
}: {
  onAddColumn: (columnTitle?: string) => void;
}) {
  const [showEditor, setShowEditor] = useState(false);
  const newColumnButtonReference = useRef<HTMLButtonElement>(null);
  const inputReference = useRef<HTMLInputElement>(null);

  function handleAddColumnClick() {
    flushSync(() => {
      setShowEditor(true);
    });

    onAddColumn();
  }

  function handleCancelClick() {
    flushSync(() => {
      setShowEditor(false);
    });

    newColumnButtonReference.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const columnTitle = formData.get('columnTitle') as string;
    onAddColumn(columnTitle);
    if (inputReference.current) {
      inputReference.current.value = '';
    }
  }

  return showEditor ? (
    <form
      className={kanbanBoardColumnClassNames}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          handleCancelClick();
        }
      }}
      onSubmit={handleSubmit}
    >
      <KanbanBoardColumnHeader>
        <Input
          aria-label="Column title"
          autoFocus
          name="columnTitle"
          onKeyDown={event => {
            if (event.key === 'Escape') {
              handleCancelClick();
            }
          }}
          placeholder="New column title ..."
          ref={inputReference}
          required
        />
      </KanbanBoardColumnHeader>

      <KanbanBoardColumnFooter>
        <Button size="sm" type="submit">
          Add
        </Button>

        <Button
          onClick={handleCancelClick}
          size="sm"
          type="button"
          variant="outline"
        >
          Cancel
        </Button>
      </KanbanBoardColumnFooter>
    </form>
  ) : (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          onClick={handleAddColumnClick}
          ref={newColumnButtonReference}
          variant="outline"
        >
          <PlusIcon />

          <span className="sr-only">Add column</span>
        </Button>
      </TooltipTrigger>

      <TooltipContent>Add a new column to the board</TooltipContent>
    </Tooltip>
  );
}

// Main component that handles authentication
export default function KanbanBoardDemo() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null; // AuthForm will be shown by App.tsx
  }

  return (
    <KanbanBoardProvider>
      <MyKanbanBoard />
    </KanbanBoardProvider>
  );
}