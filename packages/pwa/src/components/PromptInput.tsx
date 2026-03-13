interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
}

export default function PromptInput({ value, onChange, onSend, isLoading }: PromptInputProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSend();
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter prompt..."
        className="flex-1 px-4 py-3 bg-secondary border border-gray-700 rounded-lg focus:outline-none focus:border-accent"
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={!value.trim() || isLoading}
        className="px-6 py-3 bg-accent hover:bg-accent-hover text-black font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? '...' : 'Send'}
      </button>
    </form>
  );
}
