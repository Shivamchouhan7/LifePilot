import React from 'react';
import { Download, RotateCcw, Settings2 } from 'lucide-react';
import { Button } from '../ui/button';
import { USE_MOCK } from '../../services/http';

function ActionSection({ title, description, children }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function SettingsDataActions({ onExport, onReset, exporting, resetting }) {
  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <ActionSection
        title="Export your data"
        description={USE_MOCK
          ? 'Download a JSON copy of your locally saved workspace records.'
          : 'Download a JSON copy of your account records, including standalone events.'}
      >
        <Button type="button" variant="outline" onClick={onExport} disabled={exporting}>
          <Download className="mr-2 h-4 w-4" />
          {exporting ? 'Preparing export…' : USE_MOCK ? 'Export workspace data' : 'Export account data'}
        </Button>
      </ActionSection>
      {USE_MOCK && (
        <ActionSection title="Reset workspace" description="Replace saved workspace records with the original demo data.">
          <Button type="button" variant="destructive" onClick={onReset} disabled={resetting}>
            {resetting ? <Settings2 className="mr-2 h-4 w-4 animate-spin" /> : <RotateCcw className="mr-2 h-4 w-4" />}
            {resetting ? 'Resetting…' : 'Reset to demo data'}
          </Button>
        </ActionSection>
      )}
    </div>
  );
}
