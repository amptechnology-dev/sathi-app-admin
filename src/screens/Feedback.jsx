import React, { useEffect, useState, useContext, useCallback, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl
} from 'react-native';
import {
  Card,
  Text,
  useTheme,
  ActivityIndicator,
  Avatar,
  IconButton,
  Portal,
  Dialog,
  Button,
  TextInput,
  Appbar
} from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { apiCall } from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

const VIEW_MODES = {
  FEEDBACK: 'feedback',
  TOPIC: 'topic',
};

const Feedback = () => {
  const { colors } = useTheme();
  const { user } = useContext(AuthContext);
  console.log("user", user)
  // Feedback state
  const [feedbacks, setFeedbacks] = useState([]);
  const [pagination, setPagination] = useState(null);

  // Topic state
  const [topics, setTopics] = useState([]);

  // UI state
  const [viewMode, setViewMode] = useState(VIEW_MODES.FEEDBACK);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Create Topic dialog state
  const [createDialogVisible, setCreateDialogVisible] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const isUserValid = useMemo(() => !!(user && user.id && user.role), [user]);

  useEffect(() => {
    if (isUserValid) {
      loadCurrentView(false);
    }
  }, [isUserValid]); // initial load when user available

  const loadCurrentView = useCallback(async (isRefresh = false) => {
    if (viewMode === VIEW_MODES.FEEDBACK) {
      await fetchFeedbacks(isRefresh);
    } else {
      await fetchTopics(isRefresh);
    }
  }, [viewMode, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchFeedbacks = useCallback(async (isRefresh = false) => {
    if (!isUserValid) {
      console.warn('User data not available. Skipping feedback API call.');
      Toast.show({
        type: 'error',
        text1: 'Authentication Error',
        text2: 'Please login again',
      });
      return;
    }

    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      // Use GET, no need to send {id, role} anymore
      const response = await apiCall('/api/admin/feedbacks', 'GET');
      console.log("feedback: ", response)
      if (response?.success) {
        setFeedbacks(Array.isArray(response.data) ? response.data : []);
        setPagination(response.pagination ?? null);

        if (isRefresh) {
          Toast.show({
            type: 'success',
            text1: 'Refreshed',
            text2: 'Feedback list updated successfully',
          });
        }
      } else {
        throw new Error(response?.message || 'Failed to load feedbacks');
      }
    } catch (e) {
      console.log('Feedback API Error:', e);
      setError(e?.message || 'Failed to load feedbacks');

      if (e?.message === 'Unauthorized') {
        Toast.show({
          type: 'error',
          text1: 'Authentication Error',
          text2: 'Please login again',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: e?.message || 'Something went wrong',
        });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isUserValid]);


  const fetchTopics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const response = await apiCall('/api/user/feedback-topics', 'GET');
      console.log("feedback topic", response)
      if (response?.success) {
        setTopics(Array.isArray(response.data) ? response.data : []);

        if (isRefresh) {
          Toast.show({
            type: 'success',
            text1: 'Refreshed',
            text2: 'Topics updated successfully',
          });
        }
      } else {
        throw new Error(response?.message || 'Failed to load topics');
      }
    } catch (e) {
      console.log('Topics API Error:', e);
      setError(e?.message || 'Failed to load topics');
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: e?.message || 'Something went wrong',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const onToggleView = useCallback(() => {
    setViewMode(prev => prev === VIEW_MODES.FEEDBACK ? VIEW_MODES.TOPIC : VIEW_MODES.FEEDBACK);
  }, []);

  useEffect(() => {
    // Topics endpoint may not require auth; if it does, guard similarly
    if (isUserValid || viewMode === VIEW_MODES.TOPIC) {
      loadCurrentView(false);
    }
  }, [viewMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Create Topic handlers
  const openCreateDialog = useCallback(() => {
    if (!isUserValid) {
      Toast.show({
        type: 'error',
        text1: 'Authentication Required',
        text2: 'Please login as admin to create a topic',
      });
      return;
    }
    setNewTopicTitle('');
    setCreateDialogVisible(true);
  }, [isUserValid]);

  const closeCreateDialog = useCallback(() => {
    if (!creating) setCreateDialogVisible(false);
  }, [creating]);

  const handleCreateTopic = useCallback(async () => {
    const trimmedTitle = (newTopicTitle || '').trim();
    if (!trimmedTitle) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Topic title is required',
      });
      return;
    }

    if (!isUserValid) {
      Toast.show({
        type: 'error',
        text1: 'Authentication Required',
        text2: 'Please login as admin to create a topic',
      });
      return;
    }

    try {
      setCreating(true);

      // POST: {{BASE_URL}}/api/admin/feedback-topics
      const response = await apiCall(
        '/api/admin/feedback-topics',
        'POST',
        {
          id: user.id, // admin id from auth
          title: trimmedTitle
        }
      );
      console.log("feddback topic c: ", response)
      if (response?.success) {
        Toast.show({
          type: 'success',
          text1: 'Topic Created',
          text2: 'The topic was created successfully',
        });
        setCreateDialogVisible(false);
        setNewTopicTitle('');

        // Refresh the topics list; stay in Topics view
        if (viewMode !== VIEW_MODES.TOPIC) {
          setViewMode(VIEW_MODES.TOPIC);
        } else {
          fetchTopics(true);
        }
      } else {
        throw new Error(response?.message || 'Failed to create topic');
      }
    } catch (e) {
      console.log('Create Topic Error:', e);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: e?.message || 'Failed to create topic',
      });
    } finally {
      setCreating(false);
    }
  }, [newTopicTitle, isUserValid, user, viewMode, fetchTopics]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getInitials = (name = '') => {
    return name
      .trim()
      .split(/\s+/)
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  const renderFeedbackItem = ({ item }) => (
    <Card style={styles.card} mode="contained">
      <Card.Content style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Avatar.Text size={40} label={getInitials(item.submitterName)} style={styles.avatar} />
          <View style={styles.headerInfo}>
            <Text style={styles.name} variant="titleMedium">
              {item.submitterName || 'Unknown'}
            </Text>
            {!!item.submitterContact && (
              <Text style={styles.contact} variant="bodySmall">
                {item.submitterContact}
              </Text>
            )}
          </View>
          {!!item.createdAt && (
            <Text style={styles.time} variant="bodySmall">
              {formatDate(item.createdAt)}
            </Text>
          )}
        </View>

        <View style={styles.content}>
          {item.topic && typeof item.topic === 'string' && (
            <Text style={styles.topic} variant="titleSmall">
              {item.topic}
            </Text>
          )}
          {!!item.message && (
            <Text style={styles.message} variant="bodyMedium">
              {item.message}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  const renderTopicItem = ({ item }) => (
    <Card style={styles.card} mode="contained">
      <Card.Content style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Avatar.Icon size={40} icon="tag-outline" style={styles.avatar} />
          <View style={styles.headerInfo}>
            <Text style={styles.name} variant="titleMedium">
              {item.title}
            </Text>
            <Text style={styles.contact} variant="bodySmall">
              ID: {item._id}
            </Text>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  const renderHeader = () => (
    <View style={[styles.headerContainer, { backgroundColor: colors.background }]}>
      <View style={styles.headerTitleRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} variant="headlineMedium">
            {viewMode === VIEW_MODES.FEEDBACK ? 'Feedback' : 'Topics'}
          </Text>
          {viewMode === VIEW_MODES.FEEDBACK && pagination && (
            <Text style={styles.headerSubtitle} variant="bodyMedium">
              {pagination.total} feedbacks
            </Text>
          )}
          {viewMode === VIEW_MODES.TOPIC && (
            <Text style={styles.headerSubtitle} variant="bodyMedium">
              {topics.length} topics
            </Text>
          )}
        </View>

        {/* Right-side buttons */}
        {viewMode === VIEW_MODES.TOPIC ? (
          <View style={styles.headerActions}>
            <IconButton
              icon="plus-circle-outline"
              size={24}
              mode="contained-tonal"
              onPress={openCreateDialog}
              accessibilityLabel="Create Topic"
              disabled={!isUserValid || creating}
            />
            <IconButton
              icon="message-text-outline"
              size={24}
              mode="contained-tonal"
              onPress={onToggleView}
              accessibilityLabel="Show Feedback"
            />
          </View>
        ) : (
          <IconButton
            icon="tag-outline"
            size={24}
            mode="contained-tonal"
            onPress={onToggleView}
            accessibilityLabel="Show Topics"
          />
        )}
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText} variant="titleMedium">
        {viewMode === VIEW_MODES.FEEDBACK ? 'No feedback yet' : 'No topics available'}
      </Text>
      <Text style={styles.emptySubtext} variant="bodyMedium">
        {viewMode === VIEW_MODES.FEEDBACK
          ? 'Feedback submissions will appear here'
          : 'Topics will appear here'}
      </Text>
    </View>
  );

  const keyExtractor = useCallback((item) => item._id, []);

  // Loading and auth gate
  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText} variant="bodyLarge">
          {viewMode === VIEW_MODES.FEEDBACK
            ? (!user ? 'Loading user data...' : 'Loading feedback...')
            : 'Loading topics...'}
        </Text>
      </View>
    );
  }

  if (viewMode === VIEW_MODES.FEEDBACK && (!user?.id || !user?.role)) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText} variant="titleMedium">
          Authentication Required
        </Text>
        <Text style={styles.errorSubtext} variant="bodyMedium">
          Please login to view feedback
        </Text>
      </View>
    );
  }

  const data = viewMode === VIEW_MODES.FEEDBACK ? feedbacks : topics;
  const renderer = viewMode === VIEW_MODES.FEEDBACK ? renderFeedbackItem : renderTopicItem;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* <Appbar.Header style={{ backgroundColor: colors.background }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Feedback" />
      </Appbar.Header> */}
      <FlatList
        data={data}
        keyExtractor={keyExtractor}
        renderItem={renderer}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadCurrentView(true)}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={<View>{renderHeader()}</View>}
        stickyHeaderIndices={[0]}
        ListEmptyComponent={!loading ? renderEmptyState : null}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      {/* Create Topic Dialog */}
      <Portal>
        <Dialog visible={createDialogVisible} onDismiss={closeCreateDialog}>
          <Dialog.Title>Create Topic</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Topic title"
              value={newTopicTitle}
              onChangeText={setNewTopicTitle}
              mode="outlined"
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={60}
              placeholder="e.g., SLOW"
              disabled={creating}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={closeCreateDialog} disabled={creating}>
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleCreateTopic}
              loading={creating}
              disabled={creating}
            >
              Create
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {!!error && !loading && (
        <View style={styles.inlineError}>
          <Text style={styles.inlineErrorText} variant="bodySmall">
            {error}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },

  loadingContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16,
  },
  loadingText: { opacity: 0.7 },

  errorContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, gap: 8,
  },
  errorText: { fontWeight: '600', opacity: 0.8, textAlign: 'center' },
  errorSubtext: { opacity: 0.6, textAlign: 'center' },

  headerContainer: { paddingTop: 40, padding: 20, paddingBottom: 16 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
  headerSubtitle: { opacity: 0.7 },
  headerActions: { flexDirection: 'row', alignItems: 'center' },

  listContainer: { paddingHorizontal: 16, paddingBottom: 24 },
  card: { borderRadius: 16 },
  cardContent: { padding: 16 },

  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { marginRight: 12 },
  headerInfo: { flex: 1 },
  name: { fontWeight: '600', marginBottom: 2 },
  contact: { opacity: 0.7 },
  time: { opacity: 0.6 },

  content: { marginBottom: 12 },
  topic: { fontWeight: '600', marginBottom: 6, color: '#1976D2' },
  message: { lineHeight: 20, opacity: 0.8 },

  separator: { height: 12 },

  emptyContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 80, gap: 8,
  },
  emptyText: { fontWeight: '600', opacity: 0.8 },
  emptySubtext: { opacity: 0.6, textAlign: 'center' },

  inlineError: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    backgroundColor: '#FDECEA',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#F5C6CB',
  },
  inlineErrorText: { color: '#A94442' }
});

export default Feedback;
