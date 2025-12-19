import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, User, Home, Heart, Plus, Download, Share2 } from 'lucide-react-native';
import { UserProfile } from '@/types';

const COLORS = {
  dark: '#1a1a1a',
  darker: '#0f0f0f',
  gray: '#666666',
  lightGray: '#333333',
  red: '#E63946',
  white: '#ffffff',
  border: '#444444',
  gold: '#fbbf24',
  purple: '#a855f7',
};

const TEMPLATES = [
  {
    id: 1,
    title: 'Election Poster',
    category: 'Professional Template',
    badge: 'NEW',
    price: 'Free',
    image: 'https://images.pexels.com/photos/546587/pexels-photo-546587.jpeg?w=400',
  },
  {
    id: 2,
    title: 'Festival Greeting',
    category: 'Social Media Ready',
    price: '99',
    originalPrice: '199',
    image: 'https://images.pexels.com/photos/1170979/pexels-photo-1170979.jpeg?w=400',
  },
];

const CREATE_OPTIONS = [
  { name: 'WhatsApp Status', icon: '💬', color: '#25d366' },
  { name: 'Instagram Reels', icon: '📸', color: '#e1306c' },
  { name: 'YouTube Shorts', icon: '🎥', color: '#ff0000' },
  { name: 'Facebook Post', icon: '👍', color: '#1877f2' },
];

interface HomePageProps {
  user: UserProfile;
  onLogout: () => void;
  onNavigate?: (screen: string) => void;
}

export function HomePage({ user, onLogout, onNavigate }: HomePageProps) {
  const categoryIcon: { [key: string]: string } = {
    'public-figure': '🌍',
    'politicians': '👔',
    'individual': '👤',
    'business-owner': '🏪',
    'brand': '✨',
    'creative': '🎨',
  };

  const categoryColor: { [key: string]: string } = {
    'public-figure': '#3b82f6',
    'politicians': '#f97316',
    'individual': '#10b981',
    'business-owner': '#8b5cf6',
    'brand': '#ec4899',
    'creative': '#6366f1',
  };

  const icon = categoryIcon[user.category || 'individual'] || '👤';
  const bgColor = categoryColor[user.category || 'individual'] || '#10b981';

  // Animated gradient for Diwali banner - sliding effect
  const animatedValue = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: false,
      })
    ).start();
  }, []);

  const startX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const startY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.5],
  });

  const endX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const endY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.5],
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.profileCircle, { backgroundColor: `${bgColor}30` }]}>
            <Text style={styles.profileIcon}>{icon}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{user.first_name} {user.last_name}</Text>
            <Text style={styles.userCategory}>{user.category}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Bell size={24} color={COLORS.gold} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={() => onNavigate?.('profile')}>
            <User size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* White space separator */}
      <View style={styles.separator} />

      {/* Animated Diwali Banner */}
      <View style={styles.templateBanner}>
        <Animated.View style={StyleSheet.absoluteFill}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: animatedValue.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [1, 0.5, 1],
                }),
              },
            ]}
          >
            <LinearGradient
              colors={['#8B1A3D', '#7C3AED', '#6D28D9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: animatedValue.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.5, 1, 0.5],
                }),
              },
            ]}
          >
            <LinearGradient
              colors={['#9D1B5C', '#9333EA', '#7C3AED']}
              start={{ x: 1, y: 1 }}
              end={{ x: 0, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </Animated.View>
        <View style={styles.bannerGradient}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerSmallText}>CELEBRATE</Text>
            <Text style={styles.bannerTitle}>DIWALI</Text>
            <View style={styles.bannerDivider}>
              <View style={styles.dividerLine} />
              <Text style={styles.bannerSubtitle}>Festival Templates</Text>
              <View style={styles.dividerLine} />
            </View>
          </View>
          <View style={styles.bannerDecorations}>
            <Text style={styles.decoration}>🔥</Text>
            <Text style={styles.decoration}>🔥</Text>
            <Text style={styles.decoration}>🔥</Text>
          </View>
        </View>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity style={[styles.tab, styles.tabActive]}>
          <Text style={[styles.tabText, styles.tabTextActive]}>Today's Best</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabText}>Upcoming</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabText}>Most Liked</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.templatesScroll}
        contentContainerStyle={styles.templatesContent}
      >
        {TEMPLATES.map(template => (
          <TouchableOpacity key={template.id} style={styles.templateCard}>
            <View style={styles.templateImageContainer}>
              <Image
                source={{ uri: template.image }}
                style={styles.templateImage}
              />
              {template.badge && (
                <View style={styles.templateBadge}>
                  <Text style={styles.templateBadgeText}>{template.badge}</Text>
                </View>
              )}
            </View>
            <View style={styles.templateInfo}>
              <Text style={styles.templateTitle}>{template.title}</Text>
              <Text style={styles.templateCategory}>{template.category}</Text>
              <View style={styles.templatePrice}>
                <Text style={styles.price}>{template.price}</Text>
                {template.originalPrice && (
                  <>
                    <Text style={styles.originalPrice}>{template.originalPrice}</Text>
                    <Text style={styles.buyButton}>Buy</Text>
                  </>
                )}
                {!template.originalPrice && <Text style={styles.useButton}>Use</Text>}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.premiumSection}>
        <View>
          <Text style={styles.premiumTitle}>Premium Access</Text>
          <Text style={styles.premiumSubtitle}>Unlock all Indian Festival Templates</Text>
        </View>
        <TouchableOpacity style={styles.upgradeButton}>
          <Text style={styles.upgradeText}>Upgrade</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.createSection}>
        <Text style={styles.createTitle}>CREATE FOR</Text>
        <View style={styles.createGrid}>
          {CREATE_OPTIONS.map((option, index) => (
            <TouchableOpacity key={index} style={styles.createOption}>
              <View style={[styles.createIconContainer, { backgroundColor: option.color }]}>
                <Text style={styles.createIconEmoji}>{option.icon}</Text>
              </View>
              <Text style={styles.createName}>{option.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Home size={24} color={COLORS.red} />
          <Text style={styles.navLabel}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Heart size={24} color={COLORS.gray} />
          <Text style={styles.navLabel}>Liked</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navItem, styles.navItemCenter]}>
          <Plus size={32} color={COLORS.white} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Download size={24} color={COLORS.gray} />
          <Text style={styles.navLabel}>Downloads</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={onLogout}>
          <Share2 size={24} color={COLORS.gray} />
          <Text style={styles.navLabel}>Share</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  profileIcon: {
    fontSize: 24,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
  userCategory: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  separator: {
    height: 24,
    backgroundColor: COLORS.white,
  },
  templateBanner: {
    marginHorizontal: 20,
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  bannerGradient: {
    padding: 20,
    minHeight: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerContent: {
    alignItems: 'center',
    marginBottom: 16,
  },
  bannerDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  dividerLine: {
    width: 30,
    height: 2,
    backgroundColor: COLORS.gold,
  },
  bannerSmallText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    opacity: 0.8,
    letterSpacing: 1,
  },
  bannerTitle: {
    fontSize: 40,
    fontWeight: '700',
    color: COLORS.gold,
    lineHeight: 44,
  },
  bannerSubtitle: {
    fontSize: 12,
    color: COLORS.white,
    marginTop: 4,
    opacity: 0.8,
  },
  bannerDecorations: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  decoration: {
    fontSize: 24,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.border,
  },
  tabActive: {
    backgroundColor: COLORS.red,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  templatesScroll: {
    marginBottom: 20,
  },
  templatesContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  templateCard: {
    width: 140,
  },
  templateImageContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  templateImage: {
    width: 140,
    height: 160,
    borderRadius: 12,
    backgroundColor: COLORS.lightGray,
  },
  templateBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#dc2626',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  templateBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.white,
  },
  templateInfo: {
    gap: 4,
  },
  templateTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.white,
  },
  templateCategory: {
    fontSize: 11,
    color: COLORS.gray,
  },
  templatePrice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  price: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.gold,
  },
  originalPrice: {
    fontSize: 11,
    color: COLORS.gray,
    textDecorationLine: 'line-through',
  },
  useButton: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.red,
  },
  buyButton: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.red,
  },
  premiumSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    backgroundColor: COLORS.purple,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  premiumTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
  premiumSubtitle: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.8,
    marginTop: 2,
  },
  upgradeButton: {
    backgroundColor: COLORS.gold,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  upgradeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.darker,
  },
  createSection: {
    paddingHorizontal: 20,
    marginBottom: 80,
  },
  createTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.gray,
    marginBottom: 12,
    letterSpacing: 1,
  },
  createGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  createOption: {
    flex: 1,
    alignItems: 'center',
  },
  createIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  createIconEmoji: {
    fontSize: 28,
  },
  createName: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: 12,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    backgroundColor: COLORS.dark,
    paddingVertical: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
  },
  navItemCenter: {
    marginTop: 8,
  },
  navLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.gray,
  },
});
