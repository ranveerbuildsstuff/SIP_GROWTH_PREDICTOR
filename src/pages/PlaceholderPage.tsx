import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowRight } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  part: string;
  slice: number;
  description: string;
  keyDeliverables: string[];
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  part,
  slice,
  description,
  keyDeliverables,
}) => {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="blue">{part}</Badge>
            <Badge variant="slate" icon={<Clock className="w-3 h-3" />}>
              Scheduled in Slice {slice}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500 mt-1">{description}</p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/metrics')}
          iconRight={<ArrowRight className="w-3.5 h-3.5" />}
        >
          View Part 2 Metrics
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Planned Modules &amp; Fellowship Deliverables</CardTitle>
          <CardDescription>
            This module is fully mapped in `SPEC.md` and will be activated in Slice {slice}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-xs text-slate-700">
            {keyDeliverables.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default PlaceholderPage;
