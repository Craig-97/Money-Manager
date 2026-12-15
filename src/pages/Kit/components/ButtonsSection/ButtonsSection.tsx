import { useState } from 'react';
import { Check, Plus, Repeat, Trash2 } from 'lucide-react';
import { Button, IconButton } from '~/components/ui';
import { KitExample } from '../KitExample';
import { KitSection } from '../KitSection';

export const ButtonsSection = () => {
  const [saving, setSaving] = useState(false);

  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  };

  return (
    <KitSection title="Buttons" source="Dashboard header, dialog footers, sign in">
      <KitExample label="Variants">
        <Button>
          <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
          One-off payment
        </Button>
        <Button variant="accent">
          <Repeat size={16} aria-hidden="true" />
          Recurring payment
        </Button>
        <Button variant="solid">Mark as paid</Button>
        <Button variant="danger">Delete selected</Button>
        <Button variant="dangerGhost">
          <Trash2 size={16} aria-hidden="true" />
          Delete
        </Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="accent" disabled>
          Disabled
        </Button>
      </KitExample>
      <KitExample label="Sizes: md 44, lg 48, xl 54">
        <Button variant="accent">Medium</Button>
        <Button variant="accent" size="lg">
          Large
        </Button>
        <Button variant="accent" size="xl">
          Extra large
        </Button>
      </KitExample>
      <KitExample label="Loading keeps its width (click them)">
        <Button variant="solid" loading={saving} onClick={save}>
          <Check size={16} aria-hidden="true" />
          Mark as paid
        </Button>
        <Button variant="accent" loading={saving} onClick={save}>
          Save
        </Button>
        <Button variant="accent" size="xl" loading className="w-72">
          Sign in
        </Button>
      </KitExample>
      <KitExample label="Icon buttons">
        <IconButton aria-label="Add" variant="outline">
          <Plus size={18} aria-hidden="true" />
        </IconButton>
        <IconButton aria-label="Delete">
          <Trash2 size={18} aria-hidden="true" />
        </IconButton>
      </KitExample>
    </KitSection>
  );
};
