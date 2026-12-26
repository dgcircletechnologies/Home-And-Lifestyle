import React from 'react';
import { DefaultTheme, NavigationContainer, type NavigatorScreenParams } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TabBar } from '../components/TabBar';
import { theme } from '../config/theme';
import {
  AccountScreen,
  AboutScreen,
  AccessDeniedScreen,
  ActivationScreen,
  AddressFormScreen,
  AddressListScreen,
  CartScreen,
  CategoryProductsScreen,
  CheckoutScreen,
  CollectionProductsScreen,
  ContactScreen,
  FAQScreen,
  HomeScreen,
  LoginScreen,
  OrderDetailScreen,
  OrderListScreen,
  PaymentResultScreen,
  ProductDetailScreen,
  ProfileEditScreen,
  RegisterScreen,
  SearchScreen,
  ShopScreen,
  PolicyViewerScreen,
} from '../screens';
import { BlogListScreen } from '../screens/BlogListScreen';
import { BlogDetailScreen } from '../screens/BlogDetailScreen';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { CheckEmailScreen } from '../screens/CheckEmailScreen';
import { WishlistScreen } from '../screens/WishlistScreen';
import type { AuthReturnTo } from './authReturn';

export type PolicyType = 'shipping' | 'returns' | 'privacy' | 'terms';

export type StoreStackParams = {
  Main: NavigatorScreenParams<StoreTabParams> | undefined;
  Categories: undefined;
  BlogList: undefined;
  BlogDetail: { slug: string };
  CheckEmail: { email?: string } | undefined;
  CategoryProducts: { slug: string };
  CollectionProducts: { slug: string };
  ShopAll: { category?: string; collection?: string; featured?: boolean; title?: string } | undefined;
  ProductDetail: { slug: string };
  Wishlist: undefined;
  Checkout: { mode?: 'CART' | 'DIRECT'; variantId?: string; quantity?: number };
  PaymentResult: {
    orderId?: string;
    status?: 'success' | 'failure' | 'pending' | 'exception';
    orderNumber?: string;
    paymentId?: string;
    amount?: number;
    reason?: string;
  };
  OrderList: undefined;
  OrderDetail: { orderId: string; openReturn?: boolean };
  AddressList: undefined;
  AddressForm: { addressId?: string };
  ProfileEdit: undefined;
  Login: { returnTo?: AuthReturnTo } | undefined;
  Register: { returnTo?: AuthReturnTo } | undefined;
  Activation: { token?: string };
  About: undefined;
  Contact: undefined;
  FAQ: undefined;
  PolicyViewer: { type: PolicyType };
  AccessDenied: undefined;
};

export type StoreTabParams = {
  Home: undefined;
  Shop: { category?: string; collection?: string; featured?: boolean; title?: string } | undefined;
  Search: { query?: string } | undefined;
  Cart: undefined;
  Account: undefined;
};

const Tabs = createBottomTabNavigator<StoreTabParams>();
const Stack = createNativeStackNavigator<StoreStackParams>();

function makeTabStack(
  rootName: 'HomeRoot' | 'ShopRoot' | 'SearchRoot' | 'CartRoot' | 'AccountRoot',
  RootComponent: React.ComponentType<object>,
) {
  const TabStack = createNativeStackNavigator();
  return function TabStackNavigator() {
    return (
      <TabStack.Navigator screenOptions={{ headerShown: false }}>
        <TabStack.Screen name={rootName} component={RootComponent} />
        <TabStack.Screen name="Categories" component={CategoriesScreen} />
        <TabStack.Screen name="CategoryProducts" component={CategoryProductsScreen} />
        <TabStack.Screen name="CollectionProducts" component={CollectionProductsScreen} />
        <TabStack.Screen name="ShopAll" component={ShopScreen} />
        <TabStack.Screen name="ProductDetail" component={ProductDetailScreen} />
        <TabStack.Screen name="Wishlist" component={WishlistScreen} />
        <TabStack.Screen name="BlogList" component={BlogListScreen} />
        <TabStack.Screen name="BlogDetail" component={BlogDetailScreen} />
        <TabStack.Screen name="About" component={AboutScreen} />
        <TabStack.Screen name="Contact" component={ContactScreen} />
        <TabStack.Screen name="FAQ" component={FAQScreen} />
        <TabStack.Screen name="PolicyViewer" component={PolicyViewerScreen} />
        <TabStack.Screen name="OrderList" component={OrderListScreen} />
        <TabStack.Screen name="OrderDetail" component={OrderDetailScreen} />
        <TabStack.Screen name="ProfileEdit" component={ProfileEditScreen} />
        <TabStack.Screen name="AddressList" component={AddressListScreen} />
        <TabStack.Screen name="AddressForm" component={AddressFormScreen} />
      </TabStack.Navigator>
    );
  };
}

const HomeTabStack = makeTabStack('HomeRoot', HomeScreen as React.ComponentType<object>);
const ShopTabStack = makeTabStack('ShopRoot', ShopScreen as React.ComponentType<object>);
const SearchTabStack = makeTabStack('SearchRoot', SearchScreen as React.ComponentType<object>);
const CartTabStack = makeTabStack('CartRoot', CartScreen as React.ComponentType<object>);
const AccountTabStack = makeTabStack('AccountRoot', AccountScreen as React.ComponentType<object>);

function TabRoutes() {
  return (
    <Tabs.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: { position: 'absolute', backgroundColor: 'transparent', borderTopWidth: 0, elevation: 0 },
      }}
    >
      <Tabs.Screen name="Home" component={HomeTabStack} />
      <Tabs.Screen name="Shop" component={ShopTabStack} />
      <Tabs.Screen name="Search" component={SearchTabStack} />
      <Tabs.Screen name="Cart" component={CartTabStack} />
      <Tabs.Screen name="Account" component={AccountTabStack} />
    </Tabs.Navigator>
  );
}

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: theme.colors.accent,
    background: theme.colors.background,
    card: theme.colors.surface,
    text: theme.colors.ink,
    border: theme.colors.border,
    notification: theme.colors.accent,
  },
  fonts: {
    regular: { ...DefaultTheme.fonts.regular, fontFamily: theme.fonts.manropeRegular },
    medium: { ...DefaultTheme.fonts.medium, fontFamily: theme.fonts.manropeMedium },
    bold: { ...DefaultTheme.fonts.bold, fontFamily: theme.fonts.manropeBold },
    heavy: { ...DefaultTheme.fonts.heavy, fontFamily: theme.fonts.manropeBold },
  },
};

export function AppNavigation({ fontsLoaded = true }: { fontsLoaded?: boolean }) {
  return (
    <NavigationContainer
      theme={fontsLoaded ? navigationTheme : { ...navigationTheme, fonts: DefaultTheme.fonts }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={TabRoutes} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="PaymentResult" component={PaymentResultScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Activation" component={ActivationScreen} options={{ headerShown: true }} />
        <Stack.Screen name="CheckEmail" component={CheckEmailScreen} options={{ headerShown: true }} />
        <Stack.Screen name="AccessDenied" component={AccessDeniedScreen} options={{ headerShown: true }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
