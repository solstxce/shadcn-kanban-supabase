import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Column {
  id: string;
  title: string;
  color?: string;
}

interface ColumnSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (columnId: string) => void;
  columns: Column[];
  currentColumnId?: string;
  cardTitle?: string;
}

export function ColumnSelector({
  isOpen,
  onClose,
  onSelect,
  columns,
  currentColumnId,
  cardTitle,
}: ColumnSelectorProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      // Prevent background scrolling
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleSelect = (columnId: string) => {
    onSelect(columnId);
    onClose();
  };

  if (!isOpen || !mounted) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-background border border-border rounded-lg shadow-xl max-w-sm w-full mx-4 max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-foreground">Move Card</h2>
            {cardTitle && (
              <p className="text-sm text-muted-foreground truncate mt-1">
                "{cardTitle}"
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="ml-2 flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Column List */}
        <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
          {columns.map((column) => (
            <Button
              key={column.id}
              variant={column.id === currentColumnId ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start text-left h-auto p-4",
                column.id === currentColumnId && "opacity-50 cursor-not-allowed"
              )}
              onClick={() => column.id !== currentColumnId && handleSelect(column.id)}
              disabled={column.id === currentColumnId}
            >
              <div className="flex items-center space-x-3">
                {column.color && (
                  <div 
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: column.color }}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground">
                    {column.title}
                  </div>
                  {column.id === currentColumnId && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Current column
                    </div>
                  )}
                </div>
              </div>
            </Button>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}