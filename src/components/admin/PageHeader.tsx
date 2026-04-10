interface Props {
  title: string;
  description?: string;
  action?: React.ReactNode;
  count?: number;
}

export function PageHeader({ title, description, action, count }: Props) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">{title}</h1>
          {count !== undefined && (
            <span className="text-sm bg-gray-100 text-gray-600 rounded-full px-2.5 py-0.5 font-medium">
              {count}
            </span>
          )}
        </div>
        {description && <p className="text-muted-foreground text-sm mt-0.5">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}