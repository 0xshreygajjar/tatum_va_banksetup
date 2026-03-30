const STATUS_STYLES: Record<string, string> = {
  COMPLETED: 'bg-green-100 text-green-800',
  CONFIRMING: 'bg-yellow-100 text-yellow-800',
  PENDING: 'bg-blue-100 text-blue-800',
  FAILED: 'bg-red-100 text-red-800',
  ACTIVE: 'bg-green-100 text-green-800',
  FROZEN: 'bg-red-100 text-red-800',
  APPROVED: 'bg-green-100 text-green-800',
};

export default function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-800';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${style}`}>
      {status}
    </span>
  );
}
