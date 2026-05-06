import React, { ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { AlertCircle, RotateCcw } from 'lucide-react-native';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Critical App Crash:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <AlertCircle size={60} color={COLORS.error} />
            </View>
            
            <Text style={styles.title}>Oops! Something went wrong</Text>
            <Text style={styles.subtitle}>
              The application encountered an unexpected error. Don't worry, your data is safe.
            </Text>

            <View style={styles.errorBox}>
              <ScrollView style={styles.errorScroll}>
                <Text style={styles.errorTitle}>Error Details:</Text>
                <Text style={styles.errorText}>
                  {this.state.error?.toString() || 'Unknown Error'}
                </Text>
              </ScrollView>
            </View>

            <TouchableOpacity 
              style={styles.resetButton} 
              onPress={this.handleReset}
              activeOpacity={0.8}
            >
              <RotateCcw size={20} color="#FFF" />
              <Text style={styles.resetButtonText}>Retry Component</Text>
            </TouchableOpacity>

            {Platform.OS === 'web' && (
              <TouchableOpacity 
                style={styles.reloadButton} 
                onPress={() => window.location.reload()}
              >
                <Text style={styles.reloadButtonText}>Reload Entire Page</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: '#F8FAFC',
  },
  content: {
    width: '100%',
    maxWidth: 500,
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 30,
    borderRadius: BORDER_RADIUS.xl,
    boxShadow: "0px 10px 30px rgba(0,0,0,0.1)",
  },
  iconContainer: {
    marginBottom: 20,
    backgroundColor: '#FEE2E2',
    padding: 20,
    borderRadius: 100,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
  },
  errorBox: {
    width: '100%',
    height: 150,
    backgroundColor: '#F1F5F9',
    borderRadius: BORDER_RADIUS.md,
    padding: 15,
    marginBottom: 25,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  errorScroll: {
    flex: 1,
  },
  errorTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.error,
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  errorText: {
    fontSize: 13,
    color: '#334155',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: BORDER_RADIUS.md,
    width: '100%',
    justifyContent: 'center',
  },
  resetButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 10,
  },
  reloadButton: {
    marginTop: 15,
  },
  reloadButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    textDecorationLine: 'underline',
  }
});

export default ErrorBoundary;
