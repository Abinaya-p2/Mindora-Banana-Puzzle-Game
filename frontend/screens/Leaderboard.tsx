import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Image,
  ImageBackground,
  ImageSourcePropType,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AppScreen, NavigationTab } from '../navigation/navigation';
import NavItem from '../components/NavItem';
import { COLORS } from "../styles/commonStyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  navigation?: any;};
type Period = 'all' | 'week' | 'today';

type Player = {
  rank: number;
  name: string;
  title: string;
  level: number;
  badges: number;
  points: number;
  tag: string;
  tagColor: 'teal' | 'brown';
  avatar?: ImageSourcePropType;
  isMe?: boolean;
};

// LEADERBOARD PLAYERS
const PLAYERS: Player[] = [
  { rank: 1,
    name: 'Maya',
    title: 'Master',
    level: 3,
    badges: 8,
    points: 680,
    tag: '#1 Champion',
    tagColor: 'teal',
    avatar: require('../assets/images/avatar_maya.png'),},
  {
    rank: 2,
    name: 'Sam',
    title: 'Master',
    level: 3,
    badges: 6,
    points: 590,
    tag: 'Runner-up',
    tagColor: 'brown',
    avatar: require('../assets/images/avatar_sam.png'),
  },
  {
    rank: 3,
    name: 'Elena',
    title: 'Solver',
    level: 2,
    badges: 5,
    points: 510,
    tag: '3rd Place',
    tagColor: 'brown',
    avatar: require('../assets/images/avatar_elena.png'),
  },
  {
    rank: 4,
    name: 'Abi',
    title: 'Level 4',
    level: 4,
    badges: 4,
    points: 420,
    tag: 'Near podium!',
    tagColor: 'teal',
    avatar: require('../assets/images/avatar_abi.png'),
    isMe: true,
  },
  {
    rank: 5,
    name: 'David',
    title: 'Coder',
    level: 2,
    badges: 3,
    points: 380,
    tag: 'Top 5%',
    tagColor: 'brown',
    avatar: require('../assets/images/avatar_david.png'),
  },
  {
    rank: 6,
    name: 'Kevin',
    title: 'Rookie',
    level: 1,
    badges: 2,
    points: 310,
    tag: 'Challenger',
    tagColor: 'brown',
    avatar: require('../assets/images/avatar_kevin.png'),
  },
];
const ME = {
  name: 'Abi',
  title: 'Level 4 Scholar',
  level: 4,
  points: 420,
  accuracy: 94,
  rank: 4,
  total: 248,
  top: 2,
};
const TABS: { key: Period; label: string }[] = [
  { key: 'all', label: 'All Time' },
  { key: 'week', label: 'This Week' },
  { key: 'today', label: 'Today' },
];

const NAV = [
  {
    tab: NavigationTab.HOME,
    route: AppScreen.DASHBOARD,
    label: 'Home',
    image: require('../assets/images/nav_home.png'),
  },
  {
    tab: NavigationTab.RANKS,
    route: AppScreen.LEADERBOARD,
    label: 'Ranks',
    image: require('../assets/images/nav_ranks.png'),
  },
  {
    tab: NavigationTab.HISTORY,
    route: AppScreen.GAME_RESULT,
    label: 'History',
    image: require('../assets/images/nav_history.png'),
  },
  {
    tab: NavigationTab.PROFILE,
    route: AppScreen.PROFILE,
    label: 'Profile',
    image: require('../assets/images/nav_profile.png'),
  },
];

// AVATAR COMPONENT
const Avatar = ({
  player,
  size,
}: {
  player: {
    name: string;
    avatar?: ImageSourcePropType;
  };
  size: number;
}) =>
  player.avatar ? (
    <Image
      source={player.avatar}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
      }}
      resizeMode="cover"
    />
  ) : (
    <View
      style={[
        styles.avatarFallback,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <Text
        style={{
          fontSize: size * 0.42,
          fontWeight: '800',
          color: COLORS.brown,
        }}
      >
        {player.name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );

// RANK BADGE COMPONENT — separate PNG assets for ranks 1 to 6
const RANK_IMAGES: Record<number, ImageSourcePropType> = {
  1: require('../assets/images/rank_1.png'),
  2: require('../assets/images/rank_2.png'),
  3: require('../assets/images/rank_3.png'),
  4: require('../assets/images/rank_4.png'),
  5: require('../assets/images/rank_5.png'),
  6: require('../assets/images/rank_6.png'),
};

const RankBadge = ({ rank }: { rank: number; isMe?: boolean }) => (
  <View style={styles.rankBox}>
    <Image
      source={RANK_IMAGES[rank] ?? RANK_IMAGES[6]}
      style={styles.rankImage}
      resizeMode="contain"
    />
  </View>
);

// MAIN LEADERBOARD SCREEN
export default function LeaderboardScreen({ navigation }: Props) {
  const [period, setPeriod] = useState<Period>('all');
  const insets = useSafeAreaInsets();
  return (
    <ImageBackground
      source={require('../assets/images/leaderboard_bg.png')}
      style={styles.root}
      imageStyle={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.bar}
      />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack?.()}
          activeOpacity={0.8}
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={29}
            color={COLORS.ink}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => navigation?.replace?.(AppScreen.LOGIN)}
          activeOpacity={0.8}
          accessibilityLabel="Log out"
        >
          <Image
            source={require('../assets/images/icon_logout.png')}
            style={styles.logoutIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>
      {/* LEADERBOARD CONTENT */}
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          Leaderboard 🏆
        </Text>
        {/* PERIOD TABS */}
        <View style={styles.tabs}>
          {TABS.map((t) => {
            const on = period === t.key;

            return (
              <TouchableOpacity
                key={t.key}
                style={[
                  styles.tab,
                  on ? styles.tabOn : styles.tabOff,
                ]}
                onPress={() => setPeriod(t.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.tabText,
                    on && { color: '#fff' },
                  ]}
                >
                  {t.label}
                </Text>
                {t.key === 'today' && (
                  <View style={styles.liveDot} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
        {/* YOUR RANK CARD */}
        <LinearGradient
          colors={['#FFE680', '#FFD23F', '#FDC12E']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.meCard}
        >
          <View style={styles.leaf} />
          <View style={styles.meTop}>
            <View style={styles.rankPill}>
              <Ionicons
                name="flag-outline"
                size={15}
                color="#FFE680"
              />
              <Text style={styles.rankPillText}>
                Your Rank: #{ME.rank} of {ME.total} players
              </Text>
            </View>
            <View style={styles.topPill}>
              <Text style={styles.topPillText}>
                Top {ME.top}%
              </Text>
            </View>
          </View>
          <View style={styles.meBody}>
            <View>
              {/* ABI PROFILE IMAGE */}
              <Avatar
                player={{
                  name: ME.name,
                  avatar: require('../assets/images/avatar_abi.png'),
                }}
                size={70}
              />
              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>
                  {ME.level}
                </Text>
              </View>
            </View>
            <View style={styles.meInfo}>
              <View style={styles.meNameRow}>
                <Text style={styles.meName}>
                  {ME.name}
                </Text>
                <View style={styles.youChip}>
                  <Text style={styles.youChipText}>
                    You
                  </Text>
                </View>
              </View>
              <Text style={styles.meTitle}>
                {ME.title}
              </Text>
            </View>
            <View style={styles.stats}>
              <View style={styles.stat}>
                <Text style={styles.statNum}>
                  {ME.points}
                </Text>
                <Text style={styles.statLabel}>
                  points
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={styles.statNum}>
                  {ME.accuracy}%
                </Text>
                <Text style={styles.statLabel}>
                  accuracy
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* RANKING ROWS */}
        <View style={styles.list}>
          {PLAYERS.map((p) => (
            <View
              key={p.rank}
              style={[
                styles.row,
                p.isMe && styles.rowMe,
              ]}
            >
              <RankBadge
                rank={p.rank}
                isMe={p.isMe}
              />
              {/* PLAYER PROFILE IMAGE */}
              <Avatar
                player={p}
                size={67}
              />
              <View style={styles.rowName}>
                <Text style={styles.name} numberOfLines={1}>
                  {p.name}
                </Text>
                <Text style={styles.sub} numberOfLines={1}>
                  {p.title}
                </Text>
                <View style={styles.playerMeta}>
                  <View style={styles.lvChip}>
                    <Text style={styles.lvChipText}>
                      {p.isMe ? 'YOU' : `Lv.${p.level}`}
                    </Text>
                  </View>
                  <View style={styles.badgesRow}>
                    <Ionicons
                      name="trophy-outline"
                      size={13}
                      color={COLORS.gold}
                    />
                    <Text style={styles.badgesText}>
                      {p.badges} Badges
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.rowScore}>
                <Text style={styles.points}>
                  {p.points}
                </Text>

                <Text
                  style={[
                    styles.tag,
                    {
                      color:
                        p.tagColor === 'teal'
                          ? COLORS.teal
                          : COLORS.brown,
                    },
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {p.rank === 1 ? 'Champion' : p.rank === 2 ? 'Runner-up' : p.rank === 3 ? '3rd Place' : p.tag}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      {/* BOTTOM NAVIGATION */}
      <View
        style={[
          styles.bottomNav,
          {
            height: 78 + insets.bottom,
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ]}
      >
        {NAV.map((item) => (
          <NavItem
            key={item.tab}
            image={item.image}
            label={item.label}
            active={item.tab === NavigationTab.RANKS}
            onPress={() => {
              if (item.tab !== NavigationTab.RANKS) {
                navigation?.navigate?.(item.route);
              }
            }}
          />
        ))}
      </View>
    </ImageBackground>
  );
}

// STYLES
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFE680',
  },

  backgroundImage: {
    opacity: 1,
  },

  /* HEADER */
  header: {
    height: 66,
    backgroundColor: COLORS.bar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },

  backButton: {
    width: 48,
    height: 46,
    borderRadius: 25,
    backgroundColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoutButton: {
    width: 75,
    height: 75,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoutIcon: {
    width: 49,
    height: 49,
  },

  /* SCROLL */
  scroll: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 24,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.ink,
    marginLeft: 2,
  },

  /* TABS */
  tabs: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#dfd5b1',
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 8,
    shadowColor: '#857979',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
  },

  tabOn: {
    backgroundColor: COLORS.ink,
  },

  tabOff: {
    backgroundColor: '#f8e073',
  },

  tabText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.brown,
  },

  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#555',
    marginLeft: 8,
  },

  /* MY RANK CARD */
  meCard: {
    marginTop: 18,
    borderRadius: 18,
    padding: 16,
    overflow: 'hidden',
    minHeight: 124,
  },

  leaf: {
    position: 'absolute',
    right: -24,
    bottom: -30,
    width: 110,
    height: 150,
    borderTopLeftRadius: 110,
    borderBottomRightRadius: 110,
    backgroundColor: '#bda156',
    transform: [{ rotate: '20deg' }],
  },

  meTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#706953',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },

  rankPillText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f0e7c6',
  },

  topPill: {
    backgroundColor: '#e9e0bd',
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },

  topPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.brown,
  },

  meBody: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },

  levelBadge: {
    position: 'absolute',
    right: -4,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#57553b',
    alignItems: 'center',
    justifyContent: 'center',
  },

  levelBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#fff',
  },

  meInfo: {
    flex: 1,
    marginLeft: 14,
  },

  meNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  meName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.ink,
  },

  youChip: {
    backgroundColor: '#C9A21A',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },

  youChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.brown,
  },

  meTitle: {
    fontSize: 15,
    color: COLORS.brown,
  },

  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  stat: {
    alignItems: 'center',
    paddingHorizontal: 6,
  },

  statNum: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.ink,
  },

  statLabel: {
    fontSize: 12,
    color: COLORS.brown,
  },

  statDivider: {
    width: 3,
    height: 32,
    backgroundColor: '#111111',
  },

  /* RANKING LIST */
  list: {
    marginTop: 18,
    gap: 12,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.row,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 10,
    minHeight: 86,
  },

  rowMe: {
    backgroundColor: COLORS.rowMe,
    paddingVertical: 12,
  },

  rankBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  rankImage: {
    width: 42,
    height: 42,
  },

  rankNum: {
    fontSize: 23,
    fontWeight: '700',
    color: COLORS.brown,
  },

  avatarFallback: {
    backgroundColor: '#e0bc50',
    borderWidth: 1,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },

  rowName: {
    flex: 1,
    minWidth: 0,
    marginLeft: 9,
    justifyContent: 'center',
  },

  name: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.ink,
  },

  sub: {
    fontSize: 16,
    color: COLORS.brown,
    marginTop: 1,
  },

  playerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'nowrap',
    marginTop: 5,
    gap: 7,
  },

  lvChip: {
    backgroundColor: COLORS.chipBlue,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },

  lvChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.teal,
  },

  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  badgesText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.gold,
  },

  rowScore: {
    width: 76,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 5,
  },

  points: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.ink,
    lineHeight: 29,
  },

  tag: {
    width: '100%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },

  /* BOTTOM NAVIGATION */
  bottomNav: {
    minHeight: 78,
    backgroundColor: '#FFEA91',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    paddingTop: 4,
    elevation: 10,
  },
});
