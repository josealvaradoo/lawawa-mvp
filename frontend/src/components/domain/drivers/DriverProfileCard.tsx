import { Avatar } from "@/components/ui/Avatar/Avatar";
import { Badge } from "@/components/ui/Badge/Badge";
import { Card } from "@/components/ui/Card/Card";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import { driverFullName, driverInitials } from "@/lib/domain";
import type { DriverView } from "@/lib/driver/driver.type";
import { driverStatus } from "./driver-view-model";

export interface DriverProfileCardProps {
  driver: DriverView;
}

export function DriverProfileCard({ driver }: DriverProfileCardProps) {
  const status = driverStatus(driver);

  return (
    <Card>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar initials={driverInitials(driver)} name={driverFullName(driver)} size="lg" />
          <div>
            <p className="text-xl font-bold text-text-primary">{driverFullName(driver)}</p>
            <Paragraph>{driver.email}</Paragraph>
          </div>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <Badge tone={status.tone}>{status.label}</Badge>
          <span className="font-wawa-mono text-xs tabular-nums text-text-muted">{driver.id}</span>
        </div>
      </div>
    </Card>
  );
}
