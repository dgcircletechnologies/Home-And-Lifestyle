import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { env } from '../config/env';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { StoreCollection } from '../types';
import { AppText } from './AppText';
import { EditorialSectionHeading } from './HomeSectionLayout';
import { StorefrontImage } from './StorefrontVisuals';

export type ShopTheEditSectionProps = { collection?: StoreCollection | null };

export function ShopTheEditSection({ collection }: ShopTheEditSectionProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const image = collection?.products?.[0]?.primaryImage ?? collection?.products?.[0]?.image;
  const baseUrl = env.webBaseUrl || env.apiBaseUrl;
  const themeImageUri = baseUrl ? new URL('/images/home-hero-placeholder.png', baseUrl).toString() : null;
  return (
    <View style={{ backgroundColor: theme.colors.background, paddingHorizontal: 16, paddingVertical: 24 }}>
      <View
        style={{
          position: 'relative',
          width: '100%',
          height: 320,
          borderRadius: 16,
          overflow: 'hidden',
          backgroundColor: theme.colors.charcoal,
          shadowColor: '#25221F',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
          elevation: 6,
        }}
      >
        {themeImageUri ? (
          <Image
            source={{ uri: themeImageUri }}
            resizeMode="cover"
            accessibilityLabel="A sunlit living room with a sculptural lamp, cushions, and a ceramic vase"
            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' }}
          />
        ) : image ? (
          <StorefrontImage
            image={image}
            alt={collection?.name ?? 'The current edit'}
            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' }}
          />
        ) : null}
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(37,34,31,0)', 'rgba(37,34,31,0.35)', 'rgba(37,34,31,0.82)']}
          locations={[0, 0.45, 1]}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        />
        <View style={{ flex: 1, justifyContent: 'flex-end', padding: 20 }}>
          <AppText
            variant="eyebrow"
            style={{
              color: theme.colors.softBeige,
              fontFamily: theme.fonts.manropeSemiBold,
              fontSize: 10,
              lineHeight: 14,
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
          >
            {collection?.name ?? 'COLOR STORIES'}
          </AppText>
          <EditorialSectionHeading
            lead="Shop The"
            emphasis="Edit"
            style={{ color: theme.colors.white, fontSize: 24, lineHeight: 29, marginTop: 4 }}
          />
          <AppText
            variant="body"
            style={{
              color: 'rgba(255,255,255,0.9)',
              fontFamily: theme.fonts.manropeRegular,
              fontSize: 12,
              lineHeight: 16,
              maxWidth: 260,
              marginTop: 6,
            }}
          >
            Quiet shapes and vivid accents for a room that feels unmistakably yours.
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Explore collections"
            onPress={() =>
              collection
                ? navigation.navigate('CollectionProducts', { slug: collection.slug })
                : navigation.navigate('Main', { screen: 'Shop' })
            }
            style={({ pressed }) => ({
              marginTop: 14,
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              borderRadius: 999,
              backgroundColor: theme.colors.background,
              paddingHorizontal: 16,
              paddingVertical: 8,
              opacity: pressed ? 0.88 : 1,
            })}
          >
            <AppText
              style={{
                color: theme.colors.charcoal,
                fontFamily: theme.fonts.manropeSemiBold,
                fontSize: 12,
                lineHeight: 16,
              }}
            >
              Explore →
            </AppText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
