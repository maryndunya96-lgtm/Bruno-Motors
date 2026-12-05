import { useEffect, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { Select } from '@/components/common/Select';
import { Text } from '@/components/common/Text';
import { TextArea } from '@/components/common/TextArea';

export type StatusOption = { value: string; label: string };

export function StatusDialog({
  visible,
  title,
  subtitle,
  options,
  initialStatus,
  initialNotes,
  notesLabel = 'Internal notes',
  saveLabel = 'Save update',
  onClose,
  onSave,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  options: StatusOption[];
  initialStatus: string;
  initialNotes?: string | null;
  notesLabel?: string;
  saveLabel?: string;
  onClose: () => void;
  onSave: (status: string, notes: string) => Promise<void>;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [notes, setNotes] = useState(initialNotes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setStatus(initialStatus);
      setNotes(initialNotes ?? '');
      setError(null);
      setSaving(false);
    }
  }, [visible, initialStatus, initialNotes]);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSave(status, notes);
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The update could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 items-center justify-center bg-navy/60 p-4" onPress={onClose}>
        <Pressable
          className="w-full max-w-lg gap-4 rounded-2xl bg-white p-5"
          onPress={(event) => event.stopPropagation()}
        >
          <View className="gap-1">
            <Text variant="h3">{title}</Text>
            {subtitle ? (
              <Text variant="small" tone="muted">
                {subtitle}
              </Text>
            ) : null}
          </View>

          {error ? <Notice tone="error" message={error} /> : null}

          <Select
            label="New status"
            value={status}
            onChange={setStatus}
            options={options}
            required
          />

          <TextArea
            label={notesLabel}
            placeholder="Add context for the team and the customer where appropriate."
            value={notes}
            onChangeText={setNotes}
            hint="Visible to administrators. Customer-facing updates are sent automatically."
          />

          <View className="flex-row justify-end gap-2">
            <Button title="Cancel" variant="ghost" onPress={onClose} />
            <Button title={saveLabel} loading={saving} onPress={() => void save()} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
