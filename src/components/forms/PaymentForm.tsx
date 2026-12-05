import { zodResolver } from '@hookform/resolvers/zod';
import { CreditCard, Info } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Text } from '@/components/common/Text';
import { TextArea } from '@/components/common/TextArea';
import { PAYMENT_METHODS } from '@/constants';
import { formatCurrency } from '@/lib/format';
import { useSettings } from '@/lib/settings';
import { paymentFormSchema, type PaymentFormInput } from '@/lib/validations';
import { submitPayment, type OutstandingRow } from '@/services/paymentService';
import type { PaymentMethod } from '@/types/database';

function purposeKey(row: OutstandingRow): string {
  const prefix = row.type === 'Rental' ? 'rental' : row.type === 'Repair' ? 'repair' : 'sale';
  return `${prefix}:${row.id}`;
}

function methodInstructions(
  method: PaymentMethod,
  settings: ReturnType<typeof useSettings>['settings']
): string {
  if (method === 'bank_transfer') {
    return (
      settings.bank_details ??
      'Our bank details will be shared by the team. Use your booking reference as the transfer description.'
    );
  }
  if (method === 'airtel_money') {
    return settings.airtel_money ?? 'Our Airtel Money number will be shared by the team.';
  }
  if (method === 'tnm_mpamba') {
    return settings.tnm_mpamba ?? 'Our TNM Mpamba number will be shared by the team.';
  }
  return `Pay in person at the Bruno Motor offices${
    settings.address ? ` (${settings.address})` : ''
  }. A receipt will be issued and recorded by our team.`;
}

export function PaymentForm({
  outstanding,
  userId,
  onSubmitted,
}: {
  outstanding: OutstandingRow[];
  userId: string;
  onSubmitted: () => void;
}) {
  const { settings } = useSettings();
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);

  const first = outstanding[0];
  const { control, handleSubmit, setValue, reset, formState } = useForm<PaymentFormInput>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      purpose: first ? purposeKey(first) : '',
      amount: first?.balance ?? 0,
      method: 'bank_transfer',
      reference: '',
      notes: '',
    },
  });

  const method = useWatch({ control, name: 'method' }) as PaymentMethod;

  useEffect(() => {
    if (submitted) {
      reset({
        purpose: outstanding[0] ? purposeKey(outstanding[0]) : '',
        amount: outstanding[0]?.balance ?? 0,
        method: 'bank_transfer',
        reference: '',
        notes: '',
      });
    }
  }, [outstanding, reset, submitted]);

  const submit = handleSubmit(async (values) => {
    setError(null);
    const [kind, id] = values.purpose.split(':');
    if (!id) {
      setError('Select what this payment is for.');
      return;
    }
    try {
      await submitPayment(
        {
          amount: values.amount,
          method: values.method,
          reference: values.reference,
          notes: values.notes,
          rentalBookingId: kind === 'rental' ? id : null,
          repairBookingId: kind === 'repair' ? id : null,
          salesEnquiryId: kind === 'sale' ? id : null,
        },
        userId
      );
      setSubmitted(values.reference);
      onSubmitted();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Your payment could not be submitted.');
    }
  });

  if (outstanding.length === 0) {
    return (
      <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
        <View className="flex-row items-center gap-2">
          <CreditCard size={18} color="#16A34A" />
          <Text variant="h4">No outstanding balances</Text>
        </View>
        <Text variant="small" tone="muted">
          You are all paid up. New balances will appear here once a booking or repair quotation is
          approved.
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-5 md:p-6">
      <View className="gap-1">
        <Text variant="label" tone="gold">
          Make a payment
        </Text>
        <Text variant="h3">Submit your payment details</Text>
        <Text variant="small" tone="muted">
          Payments are verified by our team before they are applied to your balance.
        </Text>
      </View>

      {submitted ? (
        <Notice
          tone="success"
          title="Payment submitted"
          message={`Reference ${submitted} has been received and is awaiting verification. You will be notified once it is confirmed.`}
        />
      ) : null}

      {error ? <Notice tone="error" message={error} /> : null}

      <Controller
        control={control}
        name="purpose"
        render={({ field, fieldState }) => (
          <Select
            label="What is this payment for?"
            value={field.value}
            onChange={(value) => {
              field.onChange(value);
              const row = outstanding.find((item) => purposeKey(item) === value);
              if (row) setValue('amount', row.balance);
            }}
            options={outstanding.map((row) => ({
              value: purposeKey(row),
              label: `${row.type} · ${row.reference}`,
              description: `Balance ${formatCurrency(row.balance)}`,
            }))}
            error={fieldState.error?.message}
            required
          />
        )}
      />

      <View className="flex-col gap-3 md:flex-row">
        <Controller
          control={control}
          name="amount"
          render={({ field, fieldState }) => (
            <Input
              label="Amount (MWK)"
              placeholder="0"
              keyboardType="numeric"
              value={field.value ? String(field.value) : ''}
              onChangeText={(text) =>
                field.onChange(text.trim() === '' ? 0 : Number(text.replace(/[^\d.]/g, '')))
              }
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
        <Controller
          control={control}
          name="method"
          render={({ field, fieldState }) => (
            <Select
              label="Payment method"
              value={field.value}
              onChange={(value) => field.onChange(value as PaymentMethod)}
              options={PAYMENT_METHODS.map((option) => ({
                value: option.value,
                label: option.label,
                description: option.description,
              }))}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
      </View>

      <View className="flex-row gap-3 rounded-xl border border-gold/30 bg-gold/[0.06] p-4">
        <Info size={16} color="#B88A35" style={{ marginTop: 2 }} />
        <View className="flex-1 gap-1">
          <Text variant="small" className="font-semibold">
            How to pay with {PAYMENT_METHODS.find((option) => option.value === method)?.label}
          </Text>
          <Text variant="small" tone="muted">
            {methodInstructions(method, settings)}
          </Text>
        </View>
      </View>

      <Controller
        control={control}
        name="reference"
        render={({ field, fieldState }) => (
          <Input
            label="Payment reference"
            placeholder="e.g. bank transaction ID or Airtel Money code"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            required
          />
        )}
      />

      <Controller
        control={control}
        name="notes"
        render={({ field, fieldState }) => (
          <TextArea
            label="Notes (optional)"
            placeholder="Anything our finance team should know about this payment"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />

      <Button
        title="Submit payment for verification"
        size="lg"
        fullWidth
        loading={formState.isSubmitting}
        onPress={() => void submit()}
      />
      <Text variant="caption" tone="soft" className="text-center">
        Never send money to a number that has not been confirmed by Bruno Motor.
      </Text>
    </View>
  );
}
