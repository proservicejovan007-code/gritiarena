import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { CopyIcon } from 'lucide-react';

interface EventSnapshotData {
  id: string;
  name: string;
  date: string;
  status: string;
  snapshotHash: string;
  schemaVersion: string;
  injectionTimestamp: string;
  promptVersions: string[];
  modelConfigs: any[];
  fights: any[];
  batches: any[];
}

export function EventSnapshotInspector({ eventId }: { eventId: string }) {
  const [snapshotData, setSnapshotData] = useState<EventSnapshotData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulated API call
    setTimeout(() => {
      setSnapshotData({
        id: eventId,
        name: 'UFC 300: Pereira vs. Hill',
        date: '2024-04-13T00:00:00.000Z',
        status: 'COMPLETED',
        snapshotHash: 'a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890abcd',
        schemaVersion: '1.0.0',
        injectionTimestamp: '2024-04-10T10:30:00.000Z',
        promptVersions: ['v1.0.0', 'v1.1.0'],
        modelConfigs: [{ temperature: 0.7, top_p: 0.9 }],
        fights: [
          { id: 'f1', fighterA: { name: 'Alex Pereira' }, fighterB: { name: 'Jamahal Hill' }, weightClass: 'Light Heavyweight' },
          { id: 'f2', fighterA: { name: 'Max Holloway' }, fighterB: { name: 'Justin Gaethje' }, weightClass: 'Lightweight' }
        ],
        batches: [
          { id: 'b1', model: 'GPT-4 Turbo', promptVersion: 'v1.0.0', timestamp: '2024-04-10T11:00:00.000Z' },
          { id: 'b2', model: 'Claude 3 Opus', promptVersion: 'v1.1.0', timestamp: '2024-04-10T11:05:00.000Z' }
        ]
      });
      setLoading(false);
    }, 500);
  }, [eventId]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (loading) {
    return <div className='p-4'>Loading event snapshot...</div>;
  }

  if (!snapshotData) {
    return <div className='p-4'>No snapshot data found</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className='flex justify-between items-center'>
          <CardTitle>Event Snapshot Inspector</CardTitle>
          <Badge variant={snapshotData.status === 'COMPLETED' ? 'default' : snapshotData.status === 'LOCKED' ? 'secondary' : 'outline'}>
            {snapshotData.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='grid grid-cols-2 gap-4'>
          <div>
            <h3 className='text-sm font-medium text-muted-foreground'>Event ID</h3>
            <div className='flex items-center gap-2'>
              <code className='text-sm'>{snapshotData.id}</code>
              <Button variant='ghost' size='sm' onClick={() => copyToClipboard(snapshotData.id)}>
                <CopyIcon className='w-4 h-4' />
              </Button>
            </div>
          </div>
          <div>
            <h3 className='text-sm font-medium text-muted-foreground'>Snapshot Hash</h3>
            <div className='flex items-center gap-2'>
              <code className='text-sm font-mono truncate'>{snapshotData.snapshotHash}</code>
              <Button variant='ghost' size='sm' onClick={() => copyToClipboard(snapshotData.snapshotHash)}>
                <CopyIcon className='w-4 h-4' />
              </Button>
            </div>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div>
            <h3 className='text-sm font-medium text-muted-foreground'>Schema Version</h3>
            <p>{snapshotData.schemaVersion}</p>
          </div>
          <div>
            <h3 className='text-sm font-medium text-muted-foreground'>Injection Time</h3>
            <p>{new Date(snapshotData.injectionTimestamp).toLocaleString()}</p>
          </div>
        </div>

        <Accordion type='single' collapsible className='w-full'>
          <AccordionItem value='fights'>
            <AccordionTrigger>Fights ({snapshotData.fights.length})</AccordionTrigger>
            <AccordionContent>
              <div className='space-y-2'>
                {snapshotData.fights.map((fight) => (
                  <div key={fight.id} className='p-2 border rounded text-sm'>
                    <div className='font-medium'>{fight.fighterA.name} vs {fight.fighterB.name}</div>
                    <div className='text-xs text-muted-foreground'>{fight.weightClass}</div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value='models'>
            <AccordionTrigger>Models ({snapshotData.batches.length})</AccordionTrigger>
            <AccordionContent>
              <div className='space-y-2'>
                {snapshotData.batches.map((batch) => (
                  <div key={batch.id} className='p-2 border rounded text-sm'>
                    <div className='font-medium'>{batch.model}</div>
                    <div className='text-xs'>Prompt: {batch.promptVersion}</div>
                    <div className='text-xs'>Generated: {new Date(batch.timestamp).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}

