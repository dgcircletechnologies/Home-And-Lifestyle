import React from 'react';import {DefaultTheme,NavigationContainer,type NavigatorScreenParams} from '@react-navigation/native';import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';import {createNativeStackNavigator} from '@react-navigation/native-stack';import {TabBar} from '../components/TabBar';import {theme} from '../config/theme';import {AccountScreen,AboutScreen,AccessDeniedScreen,ActivationScreen,AddressFormScreen,AddressListScreen,CartScreen,CategoryProductsScreen,CheckoutScreen,CollectionProductsScreen,ContactScreen,FAQScreen,HomeScreen,LoginScreen,OrderDetailScreen,OrderListScreen,PaymentResultScreen,ProductDetailScreen,ProfileEditScreen,RegisterScreen,SearchScreen,ShopScreen,PolicyViewerScreen} from '../screens';
import { BlogListScreen } from '../screens/BlogListScreen';
import { BlogDetailScreen } from '../screens/BlogDetailScreen';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { CheckEmailScreen } from '../screens/CheckEmailScreen';
import type { AuthReturnTo } from './authReturn';
export type PolicyType='shipping'|'returns'|'privacy'|'terms';
export type StoreStackParams={Main:NavigatorScreenParams<StoreTabParams>|undefined;Categories:undefined;BlogList:undefined;BlogDetail:{slug:string};CheckEmail:{email?:string}|undefined;CategoryProducts:{slug:string};CollectionProducts:{slug:string};ProductDetail:{slug:string};Checkout:{mode?:'CART'|'DIRECT';variantId?:string;quantity?:number};PaymentResult:{orderId?:string;status?:'success'|'failure'|'pending'|'exception';orderNumber?:string;paymentId?:string;amount?:number;reason?:string};OrderList:undefined;OrderDetail:{orderId:string};AddressList:undefined;AddressForm:{addressId?:string};ProfileEdit:undefined;Login:{returnTo?:AuthReturnTo}|undefined;Register:{returnTo?:AuthReturnTo}|undefined;Activation:{token?:string};About:undefined;Contact:undefined;FAQ:undefined;PolicyViewer:{type:PolicyType};AccessDenied:undefined};
export type StoreTabParams={Home:undefined;Shop:{category?:string;collection?:string;featured?:boolean;title?:string}|undefined;Search:{query?:string}|undefined;Cart:undefined;Account:undefined};
const Tabs=createBottomTabNavigator<StoreTabParams>();const Stack=createNativeStackNavigator<StoreStackParams>();
function TabRoutes(){return <Tabs.Navigator tabBar={(props)=><TabBar {...props}/>} screenOptions={{headerShown:false,tabBarStyle:{position:'absolute',backgroundColor:'transparent',borderTopWidth:0,elevation:0}}}><Tabs.Screen name="Home" component={HomeScreen}/><Tabs.Screen name="Shop" component={ShopScreen}/><Tabs.Screen name="Search" component={SearchScreen}/><Tabs.Screen name="Cart" component={CartScreen}/><Tabs.Screen name="Account" component={AccountScreen}/></Tabs.Navigator>}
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
export function AppNavigation({fontsLoaded=true}:{fontsLoaded?:boolean}){return <NavigationContainer theme={fontsLoaded?navigationTheme:{...navigationTheme,fonts:DefaultTheme.fonts}}><Stack.Navigator><Stack.Screen name="Main" component={TabRoutes} options={{headerShown:false}}/><Stack.Screen name="Categories" component={CategoriesScreen} options={{headerShown:false}}/><Stack.Screen name="BlogList" component={BlogListScreen} options={{headerShown:false}}/><Stack.Screen name="BlogDetail" component={BlogDetailScreen} options={{headerShown:false}}/><Stack.Screen name="CheckEmail" component={CheckEmailScreen}/><Stack.Screen name="CategoryProducts" component={CategoryProductsScreen} options={{headerShown:false}}/><Stack.Screen name="CollectionProducts" component={CollectionProductsScreen} options={{headerShown:false}}/><Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{headerShown:false}}/><Stack.Screen name="Checkout" component={CheckoutScreen} options={{headerShown:false}}/><Stack.Screen name="PaymentResult" component={PaymentResultScreen} options={{headerShown:false}}/><Stack.Screen name="OrderList" component={OrderListScreen} options={{headerShown:false}}/><Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{headerShown:false}}/><Stack.Screen name="AddressList" component={AddressListScreen} options={{headerShown:false}}/><Stack.Screen name="AddressForm" component={AddressFormScreen} options={{headerShown:false}}/><Stack.Screen name="ProfileEdit" component={ProfileEditScreen} options={{headerShown:false}}/><Stack.Screen name="Login" component={LoginScreen} options={{headerShown:false}}/><Stack.Screen name="Register" component={RegisterScreen} options={{headerShown:false}}/><Stack.Screen name="Activation" component={ActivationScreen}/><Stack.Screen name="About" component={AboutScreen} options={{headerShown:false}}/><Stack.Screen name="Contact" component={ContactScreen} options={{headerShown:false}}/><Stack.Screen name="FAQ" component={FAQScreen} options={{headerShown:false}}/><Stack.Screen name="PolicyViewer" component={PolicyViewerScreen} options={{headerShown:false}}/><Stack.Screen name="AccessDenied" component={AccessDeniedScreen}/></Stack.Navigator></NavigationContainer>}
