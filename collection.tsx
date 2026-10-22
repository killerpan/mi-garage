import { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { CarRow } from '../components/CarRow';
import { Btn, C } from '../components/ui';
import { changeQuantity, deleteCar, searchCars, type Car } from '../lib/db';
import { clearDraft } from '../lib/draft';

export default function Collection() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [cars, setCars] = useState<Car[]>([]);

  const load = useCallback(async () => {
    setCars(await searchCars(q));
  }, [q]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function confirmDelete(car: Car) {
    Alert.alert('Eliminar auto', `¿Eliminar "${car.name}" de tu colección?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await deleteCar(car.id);
          load();
        },
      },
    ]);
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={s.searchWrap}>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Buscar por nombre, serie, color, año o código"
          placeholderTextColor="#9AA0AA"
          style={s.search}
          clearButtonMode="while-editing"
          autoCorrect={false}
        />
        <Text style={s.count}>
          {cars.length} {cars.length === 1 ? 'modelo' : 'modelos'}. Mantén presionado un auto para eliminarlo.
        </Text>
      </View>

      <FlatList
        data={cars}
        keyExtractor={(c) => String(c.id)}
        contentContainerStyle={s.list}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item }) => (
          <CarRow
            car={item}
            onInc={async () => {
              await changeQuantity(item.id, 1);
              load();
            }}
            onDec={async () => {
              if (item.quantity <= 1) return confirmDelete(item);
              await changeQuantity(item.id, -1);
              load();
            }}
            onLongPress={() => confirmDelete(item)}
          />
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyText}>
              {q ? 'Ningún auto coincide con esa búsqueda.' : 'Tu garage está vacío. Escanea o fotografía tu primer Hot Wheels.'}
            </Text>
            {!q && (
              <Btn
                title="Escanear código de barras"
                onPress={() => {
                  clearDraft();
                  router.push('/scan');
                }}
              />
            )}
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  searchWrap: { padding: 16, paddingBottom: 8, gap: 6 },
  search: {
    backgroundColor: C.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: C.text,
  },
  count: { fontSize: 12, color: C.muted },
  list: { padding: 16, paddingTop: 8 },
  empty: { gap: 16, paddingTop: 40 },
  emptyText: { fontSize: 16, color: C.muted, textAlign: 'center' },
});
