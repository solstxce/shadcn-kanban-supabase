import { createId } from '@paralleldrive/cuid2';
import {
  MoreHorizontalIcon,
  PenIcon,
  PlusIcon,
  Trash2Icon,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';

import { useJsLoaded } from '@/hooks/use-js-loaded';
import {
  KanbanProvider,
  KanbanBoard,
  KanbanHeader,
  KanbanCards,
  KanbanCard,
} from './dnd-kanban';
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
import {
  KANBAN_BOARD_CIRCLE_COLORS_MAP,
  KANBAN_BOARD_CIRCLE_COLORS,
  type KanbanBoardCircleColor,
} from '@/lib/kanban-constants';

// Types for our kanban system
type Card = {
  id: string;
  name: string;
  column: string;
  title: string;
};

type Column = {
  id: string;
  name: string;
  title: string;
  color: KanbanBoardCircleColor;
};

export function MyKanbanBoard() {
  const [columns, setColumns] = useState<Column[]>([
    {
      id: 'eowdjiak9f9jr27po347jr47',
      name: 'Backlog',
      title: 'Backlog',
      color: 'primary',
    },
    {
      id: 'ad1wx5djclsilpu8sjmp9g70',
      name: 'To Do',
      title: 'To Do',
      color: 'blue',
    },
    {
      id: 'zm3vyxyo0x47tl60340w8jrl',
      name: 'In Progress',
      title: 'In Progress',
      color: 'red',
    },
    {
      id: 'rzaksqoyfvgjbw466puqu9uk',
      name: 'In Review',
      title: 'In Review',
      color: 'yellow',
    },
    {
      id: 'w27comaw16gy2jxphpmt9xxv',
      name: 'Done',
      title: 'Done',
      color: 'green',
    },
  ]);

  const [cards, setCards] = useState<Card[]>([
    {
      id: '1',
      name: 'Add a new column',
      title: 'Add a new column',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '2',
      name: 'Add a new card',
      title: 'Add a new card',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '3',
      name: 'Move a card to another column',
      title: 'Move a card to another column',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '4',
      name: 'Delete a column',
      title: 'Delete a column',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '5',
      name: 'Delete a card',
      title: 'Delete a card',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '6',
      name: 'Update a card title',
      title: 'Update a card title',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '7',
      name: 'Edit a column title',
      title: 'Edit a column title',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '8',
      name: `Check out

multi line

card content`,
      title: `Check out

multi line

card content`,
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '9',
      name: 'Move a card between two other cards',
      title: 'Move a card between two other cards',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '10',
      name: 'Turn on screen reader and listen to the announcements',
      title: 'Turn on screen reader and listen to the announcements',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '11',
      name: 'Notice how with enough cards, the columns become scrollable',
      title: 'Notice how with enough cards, the columns become scrollable',
      column: 'eowdjiak9f9jr27po347jr47',
    },
    {
      id: '12',
      name: 'Install the Shadcn Kanban board into your project',
      title: 'Install the Shadcn Kanban board into your project',
      column: 'ad1wx5djclsilpu8sjmp9g70',
    },
    {
      id: '13',
      name: 'Build amazing apps',
      title: 'Build amazing apps',
      column: 'ad1wx5djclsilpu8sjmp9g70',
    },
    {
      id: '14',
      name: 'Make some magic',
      title: 'Make some magic',
      column: 'zm3vyxyo0x47tl60340w8jrl',
    },
    {
      id: '15',
      name: 'Stay healthy',
      title: 'Stay healthy',
      column: 'zm3vyxyo0x47tl60340w8jrl',
    },
    {
      id: '16',
      name: 'Drink water 💧',
      title: 'Drink water 💧',
      column: 'zm3vyxyo0x47tl60340w8jrl',
    },
    {
      id: '17',
      name: 'Hey, the column to the left of me is empty!',
      title: 'Hey, the column to the left of me is empty!',
      column: 'w27comaw16gy2jxphpmt9xxv',
    },
    {
      id: '18',
      name: 'And using the button to the right of me, you can add columns.',
      title: 'And using the button to the right of me, you can add columns.',
      column: 'w27comaw16gy2jxphpmt9xxv',
    },
  ]);

  const jsLoaded = useJsLoaded();

  const handleDataChange = (newData: Card[]) => {
    setCards(newData);
  };

  const handleAddColumn = (title?: string) => {
    if (title) {
      const newColumn: Column = {
        id: createId(),
        name: title,
        title,
        color: KANBAN_BOARD_CIRCLE_COLORS[columns.length % KANBAN_BOARD_CIRCLE_COLORS.length] ?? 'primary',
      };
      setColumns(prev => [...prev, newColumn]);
    }
  };

  const handleDeleteColumn = (columnId: string) => {
    setColumns(prev => prev.filter(col => col.id !== columnId));
    setCards(prev => prev.filter(card => card.column !== columnId));
  };

  const handleUpdateColumnTitle = (columnId: string, title: string) => {
    setColumns(prev =>
      prev.map(col =>
        col.id === columnId ? { ...col, title, name: title } : col
      )
    );
  };

  const handleAddCard = (columnId: string, cardContent: string) => {
    const newCard: Card = {
      id: createId(),
      name: cardContent,
      title: cardContent,
      column: columnId,
    };
    setCards(prev => [...prev, newCard]);
  };

  const handleDeleteCard = (cardId: string) => {
    setCards(prev => prev.filter(card => card.id !== cardId));
  };

  const handleUpdateCardTitle = (cardId: string, cardTitle: string) => {
    setCards(prev =>
      prev.map(card =>
        card.id === cardId
          ? { ...card, title: cardTitle, name: cardTitle }
          : card
      )
    );
  };

  if (!jsLoaded) {
    return (
      <div className="flex h-full flex-grow items-start gap-x-3 md:gap-x-4 overflow-x-auto py-1 px-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="w-72 sm:w-80 md:w-64 h-96 flex-shrink-0" />
        ))}
      </div>
    );
  }

  return (
    <div className="h-full p-4">
      <KanbanProvider
        columns={columns}
        data={cards}
        onDataChange={handleDataChange}
        className="h-full"
      >
        {(column) => (
          <KanbanBoard key={column.id} id={column.id}>
            <KanbanHeader className="flex items-center justify-between px-2 py-1">
              <MyKanbanBoardColumnTitle
                column={column}
                onUpdateColumnTitle={handleUpdateColumnTitle}
                onDeleteColumn={handleDeleteColumn}
              />
            </KanbanHeader>
            
            <KanbanCards id={column.id}>
              {(card) => (
                <KanbanCard key={card.id} id={card.id} name={card.name} column={card.column}>
                  <MyKanbanBoardCard
                    card={card as Card}
                    onUpdateCardTitle={handleUpdateCardTitle}
                    onDeleteCard={handleDeleteCard}
                  />
                </KanbanCard>
              )}
            </KanbanCards>

            <div className="p-2">
              <MyNewKanbanBoardCard
                columnId={column.id}
                onAddCard={handleAddCard}
              />
            </div>
          </KanbanBoard>
        )}
      </KanbanProvider>
      
      <div className="mt-4">
        <MyNewKanbanBoardColumn onAddColumn={handleAddColumn} />
      </div>
    </div>
  );
}

// Color circle component
function KanbanColorCircle({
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
function MyKanbanBoardColumnTitle({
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
        />
      </form>
    );
  }

  return (
    <>
      <h2 className="text-muted-foreground inline-flex items-center text-sm font-medium">
        <KanbanColorCircle color={column.color} />
        {column.title}
      </h2>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-6 text-muted-foreground">
            <MoreHorizontalIcon />
            <span className="sr-only">More options for {column.title}</span>
          </Button>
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
  );
}

// Card component
function MyKanbanBoardCard({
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
          className="min-h-min resize-none"
        />
      </form>
    );
  }

  return (
    <div className="group relative">
      <div onClick={() => setIsEditingTitle(true)} className="cursor-pointer">
        <p className="text-xs leading-5 whitespace-pre-wrap">{card.title}</p>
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
function MyNewKanbanBoardCard({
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
          className="mb-2 min-h-min resize-none"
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
      className="w-full justify-start"
      onClick={() => setShowNewCardForm(true)}
    >
      <PlusIcon />
      New card
    </Button>
  );
}

// New column component
function MyNewKanbanBoardColumn({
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
      <div className="w-72 sm:w-80 md:w-64 flex-shrink-0 rounded-lg border p-2">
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
            className="mb-2"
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
        <Button variant="outline" onClick={() => setShowEditor(true)}>
          <PlusIcon />
          <span className="sr-only">Add column</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>Add a new column to the board</TooltipContent>
    </Tooltip>
  );
}

// Main wrapper component
export default function KanbanBoardDemo() {
  return (
    <TooltipProvider>
      <MyKanbanBoard />
    </TooltipProvider>
  );
}