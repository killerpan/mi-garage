import { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { CarArt } from '../components/art';
import { CarCard } from '../components/CarCard';
import { Btn, C, F } from '../components/ui';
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
          placeholderTextColor="#6F7894"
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
        numColumns={2}
        columnWrapperStyle={s.columns}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <CarCard
            car={item}
            style={s.item}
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
            <View style={{ alignItems: 'center' }}>
              <CarArt width={200} color={C.track} />
            </View>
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
  searchWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, gap: 8, backgroundColor: C.navy },
  search: {
    fontFamily: F.body,
    backgroundColor: C.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: C.text,
  },
  count: { fontFamily: F.body, fontSize: 13, color: C.onBgMuted },
  list: { padding: 16, paddingBottom: 40, gap: 12 },
  columns: { justifyContent: 'space-between' },
  item: { width: '48.2%' },
  empty: { gap: 20, paddingTop: 48 },
  emptyText: { fontFamily: F.bold, fontSize: 18, lineHeight: 25, color: C.onBg, textAlign: 'center' },
});
