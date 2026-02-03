import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'gold' | 'success' | 'warning';
}

export function StatsCard({ title, value, icon: Icon, trend, variant = 'default' }: StatsCardProps) {
  return (
    <Card className={cn(
      "relative overflow-hidden transition-all duration-300 hover:shadow-elegant",
      variant === 'gold' && 'border-secondary/30 bg-gradient-to-br from-secondary/5 to-secondary/10',
      variant === 'success' && 'border-success/30 bg-gradient-to-br from-success/5 to-success/10',
      variant === 'warning' && 'border-warning/30 bg-gradient-to-br from-warning/5 to-warning/10',
    )}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight text-foreground">{value}</p>
            {trend && (
              <p className={cn(
                "text-xs font-medium",
                trend.isPositive ? "text-success" : "text-destructive"
              )}>
                {trend.isPositive ? '+' : ''}{trend.value}% from last month
              </p>
            )}
          </div>
          <div className={cn(
            "flex h-14 w-14 items-center justify-center rounded-xl",
            variant === 'gold' && 'bg-secondary/20 text-secondary-foreground',
            variant === 'success' && 'bg-success/20 text-success',
            variant === 'warning' && 'bg-warning/20 text-warning',
            variant === 'default' && 'bg-primary/10 text-primary',
          )}>
            <Icon className="h-7 w-7" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
