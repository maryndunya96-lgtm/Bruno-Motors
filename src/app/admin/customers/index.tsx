import { useRouter } from 'expo-router';
import { ArrowRight, Search, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Text } from '@/components/common/Text';
import { useAsync, useDebouncedValue } from '@/hooks/useAsync';
import { formatCurrency, formatDate } from '@/lib/format';
import { listCustomersWithStats } from '@/services/profileService';

export default function AdminCustomersScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const { data, loading, error, refresh } = useAsync(
    () => listCustomersWithStats(debouncedSearch),
    [debouncedSearch]
  );

  return (
    <View className="gap-5">
      <PageHeader
        title="Customers"
        subtitle="Every registered customer with their bookings, enquiries, repairs and verified payments."
      />

      <View className="flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
        <Search size={17} color="#9AA1AA" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name, email or phone"
          placeholderTextColor="#9AA1AA"
          className="flex-1 py-3 text-[15px] text-ink"
        />
      </View>

      {loading ? (
        <LoadingState label="Loading customers…" />
      ) : error ? (
        <ErrorState message={error} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<Users size={28} color="#6B7280" />}
          title="No customers found"
          description="Customer accounts will appear here after registration."
        />
      ) : (
        <View className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
          {data.map((customer, index) => (
            <Pressable
              key={customer.id}
              onPress={() => router.push(`/admin/customers/${customer.id}` as never)}
              className={`flex-col gap-3 p-4 hover:bg-mist md:flex-row md:items-center ${
                index > 0 ? 'border-t border-black/[0.05]' : ''
              }`}
            >
              <View className="flex-row items-center gap-3 md:w-[300px]">
                <Avatar name={customer.full_name} uri={customer.avatar_url} size={42} />
                <View className="flex-1 gap-0.5">
                  <Text variant="small" className="font-semibold">
                    {customer.full_name}
                  </Text>
                  <Text variant="caption" tone="soft" numberOfLines={1}>
                    {customer.email ?? customer.phone ?? 'No contact details'}
                  </Text>
                  <Text variant="caption" tone="soft">
                    Joined {formatDate(customer.created_at)}
                  </Text>
                </View>
              </View>

              <View className="flex-1 flex-row flex-wrap gap-4">
                <Metric label="Rentals" value={customer.rentals} />
                <Metric label="Active" value={customer.activeRentals} />
                <Metric label="Enquiries" value={customer.enquiries} />
                <Metric label="Repairs" value={customer.repairs} />
                <Metric label="Verified paid" value={formatCurrency(customer.verifiedPaid, 'MWK', { compact: true })} />
              </View>

              <ArrowRight size={16} color="#9AA1AA" />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <View className="gap-0.5">
      <Text variant="caption" tone="soft">
        {label}
      </Text>
      <Text variant="small" className="font-semibold">
        {value}
      </Text>
    </View>
  );
}
