import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useArenaStore } from "@/stores/arenaStore";

interface Event {
  id: string;
  name: string;
  date: string;
  status: string;
}

interface EventSelectorProps {
  events: Event[];
  currentEventId: string | null;
  loading: boolean;
  onEventChange: (eventId: string) => void;
}

export function EventSelector({ events, currentEventId, loading, onEventChange }: EventSelectorProps) {
  // Find the current event name based on the ID
  const currentEvent = events.find(event => event.id === currentEventId);
  const currentEventName = currentEvent ? currentEvent.name : "";

  const handleEventChange = (value: string) => {
    onEventChange(value);
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">AI Arena</h1>
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground">
            MMA Prediction Engine
          </div>
          <Select value={currentEventId || ""} onValueChange={handleEventChange}>
            <SelectTrigger className="w-[300px]" disabled={loading}>
              <SelectValue placeholder={loading ? "Loading events..." : "Select an event"} />
            </SelectTrigger>
            <SelectContent>
              {events.map((event) => (
                <SelectItem key={event.id} value={event.id}>
                  <div className="flex items-center gap-2">
                    <span>{event.name}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      event.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                      event.status === 'LOCKED' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {event.status}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}