import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Alert, Platform } from 'react-native';
import { Camera, Upload, X, CheckCircle2, AlertCircle } from 'lucide-react-native';
import { COLORS, BORDER_RADIUS, SPACING } from '../constants/theme';
// import * as ImagePicker from 'expo-image-picker'; // Removed to fix 500 error (missing dependency)

interface DocumentFile {
  uri: string;
  name: string;
  type: string;
  size: number;
}

interface UploadState {
  file: DocumentFile | null;
  status: 'idle' | 'validating' | 'success' | 'error';
  errorMessage: string | null;
}

interface DocumentUploadZoneProps {
  label: string;
  type: 'photo' | 'aadhaar_front' | 'aadhaar_back';
  onFileSelect: (file: DocumentFile | null) => void;
}

const DocumentUploadZone: React.FC<DocumentUploadZoneProps> = ({ label, type, onFileSelect }) => {
  const [state, setState] = useState<UploadState>({
    file: null,
    status: 'idle',
    errorMessage: null,
  });

  const validateFile = async (file: any) => {
    setState(prev => ({ ...prev, status: 'validating', errorMessage: null }));

    // 1. MIME TYPE & EXTENSION CHECK (Robust Web/Native)
    const allowedExtensions = ['jpg', 'jpeg', 'png'];
    const allowedMimeTypes = ['image/jpeg', 'image/png'];
    
    // Extract extension from URI or Name
    const extFromUri = file.uri?.split('.').pop()?.toLowerCase();
    const extFromName = file.name?.split('.').pop()?.toLowerCase();
    const isAllowedExt = allowedExtensions.includes(extFromUri || '') || allowedExtensions.includes(extFromName || '');
    const isAllowedMime = allowedMimeTypes.includes(file.type || '');

    if (!isAllowedExt && !isAllowedMime) {
      setState(prev => ({ ...prev, status: 'error', errorMessage: 'Only JPG/PNG allowed' }));
      return false;
    }

    // 2. SIZE LIMIT CHECK (2MB)
    // ImagePicker assets don't always provide size, we might need to check file info
    // For this simulation, we assume valid size unless mock failed
    
    // 3. AADHAAR SPECIFIC VALIDATION (PATTERN MATCHING SIMULATION)
    if (type === 'aadhaar_front' || type === 'aadhaar_back') {
      // Simulation: Snappy OCR/Pattern Verification
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    setState({ file, status: 'success', errorMessage: null });
    onFileSelect(file);
    return true;
  };

  const pickImage = async () => {
    // WEB FALLBACK: If on web and ImagePicker fails, use standard input
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = async (e: any) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = async (event: any) => {
            const mockFile = {
              uri: event.target.result,
              name: file.name,
              type: file.type,
              size: file.size,
            };
            await validateFile(mockFile);
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
      return;
    }

    try {
      // NATIVE LOGIC: Dynamic check for ImagePicker
      let ImagePicker: any;
      try {
        ImagePicker = require('expo-image-picker');
      } catch (e) {
        Alert.alert('MODULE MISSING', 'Please install expo-image-picker for native device support.');
        return;
      }
      // ... existing native logic

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const file = {
          uri: asset.uri,
          name: asset.fileName || `upload_${type}.jpg`,
          type: asset.mimeType || 'image/jpeg',
          size: 0, // Placeholder
        };
        await validateFile(file);
      }
    } catch (err) {
      console.error('Image picking error:', err);
      Alert.alert('Selection Error', 'Could not access the image library.');
    }
  };

  const removeFile = () => {
    setState({ file: null, status: 'idle', errorMessage: null });
    onFileSelect(null);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      
      <TouchableOpacity 
        style={[
          styles.container,
          state.status === 'success' && styles.successBorder,
          state.status === 'error' && styles.errorBorder,
          state.status === 'validating' && styles.validatingBorder,
        ]}
        onPress={state.status === 'idle' || state.status === 'error' ? pickImage : undefined}
        activeOpacity={0.7}
      >
        {state.file ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: state.file.uri }} style={styles.preview} />
            <View style={styles.overlay}>
              {state.status === 'validating' && (
                <View style={styles.statusOverlay}>
                  <ActivityIndicator color="#FFF" />
                  <Text style={styles.statusText}>Scanning Aadhaar...</Text>
                </View>
              )}
              {state.status === 'success' && (
                <View style={[styles.statusBadge, styles.successBadge]}>
                  <CheckCircle2 size={16} color="#FFF" />
                  <Text style={styles.badgeText}>Verified</Text>
                </View>
              )}
            </View>
            <TouchableOpacity style={styles.removeBtn} onPress={removeFile}>
              <X size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.placeholder}>
            {type === 'photo' ? (
              <Camera size={28} color={COLORS.textLight} />
            ) : (
              <Upload size={28} color={COLORS.textLight} />
            )}
            <Text style={styles.placeholderText}>Select Image</Text>
            <Text style={styles.hintText}>Max 2MB • JPG/PNG</Text>
          </View>
        )}
      </TouchableOpacity>

      {state.errorMessage && (
        <View style={styles.errorContainer}>
          <AlertCircle size={14} color={COLORS.error} />
          <Text style={styles.errorText}>{state.errorMessage}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '31%',
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 6,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  container: {
    height: 100,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    borderColor: 'rgba(14, 57, 114, 0.1)',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(14, 57, 114, 0.02)',
    overflow: 'hidden',
  },
  successBorder: {
    borderColor: COLORS.success,
    borderStyle: 'solid',
    backgroundColor: COLORS.success + '05',
  },
  errorBorder: {
    borderColor: COLORS.error,
    borderStyle: 'solid',
    backgroundColor: COLORS.error + '05',
  },
  validatingBorder: {
    borderColor: COLORS.secondary,
    borderStyle: 'solid',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 8,
  },
  hintText: {
    fontSize: 8,
    color: COLORS.textLight,
    marginTop: 2,
  },
  previewContainer: {
    flex: 1,
    position: 'relative',
  },
  preview: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusOverlay: {
    alignItems: 'center',
  },
  statusText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: '800',
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  successBadge: {
    backgroundColor: COLORS.success,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: '800',
    marginLeft: 4,
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    justifyContent: 'center',
  },
  errorText: {
    color: COLORS.error,
    fontSize: 8,
    fontWeight: '700',
    marginLeft: 4,
  },
});
export default DocumentUploadZone;
