interface StreamEvent {
  type: string;
  data: string;
  timestamp: number;
}

interface OutputStreamProps {
  events: StreamEvent[];
}

export default function OutputStream({ events }: OutputStreamProps) {
  if (events.length === 0) {
    return (
      <div className="text-gray-500 text-center py-8">
        Waiting for output...
      </div>
    );
  }

  return (
    <div className="output-stream space-y-2">
      {events.map((event, index) => (
        <div
          key={index}
          className={`${
            event.type === 'error' ? 'text-red-400' :
            event.type === 'complete' ? 'text-green-400' :
            event.type === 'connected' ? 'text-blue-400' :
            'text-gray-100'
          }`}
        >
          {event.type === 'tool-use' && <span className="text-blue-400">[Tool] </span>}
          {event.data}
        </div>
      ))}
    </div>
  );
}
