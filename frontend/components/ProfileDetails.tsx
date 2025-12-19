import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Camera, Phone, Mail, MapPin, Briefcase, Check } from 'lucide-react-native';
import { COLORS } from '@/constants/colors';

const TITLES = ['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Er.'];
const STATES = ['Maharashtra', 'Delhi', 'Gujarat', 'Karnataka', 'Rajasthan', 'Uttar Pradesh'];
const DISTRICTS = ['Pune', 'Mumbai', 'Nashik'];
const TAHSILS = ['Haveli', 'Khed', 'Mulshi'];
const POLITICAL_PARTIES = [
  'Bharatiya Janata Party (BJP)',
  'Indian National Congress (INC)',
  'Aam Aadmi Party (AAP)',
  'Shiv Sena',
  'Independent',
  'Other',
];

interface ProfileDetailsProps {
  phone: string;
  onContinue: (data: {
    title: string;
    first_name: string;
    middle_name: string;
    last_name: string;
    alternate_phone: string;
    email?: string;
    state?: string;
    district?: string;
    tahsil?: string;
    designation?: string;
    political_party?: string;
  }) => void;
  loading: boolean;
  error: string | null;
  initialData?: {
    title?: string | null;
    first_name?: string | null;
    middle_name?: string | null;
    last_name?: string | null;
    alternate_phone?: string | null;
    email?: string | null;
    state?: string | null;
    district?: string | null;
    tahsil?: string | null;
    designation?: string | null;
    political_party?: string | null;
  };
}

export function ProfileDetails({ phone, onContinue, loading, error, initialData }: ProfileDetailsProps) {
  const [title, setTitle] = useState(initialData?.title || 'Mr.');
  const [firstName, setFirstName] = useState(initialData?.first_name || '');
  const [middleName, setMiddleName] = useState(initialData?.middle_name || '');
  const [lastName, setLastName] = useState(initialData?.last_name || '');
  const [alternatePhone, setAlternatePhone] = useState(initialData?.alternate_phone || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [state, setState] = useState(initialData?.state || '');
  const [district, setDistrict] = useState(initialData?.district || '');
  const [tahsil, setTahsil] = useState(initialData?.tahsil || '');
  const [designation, setDesignation] = useState(initialData?.designation || '');
  const [politicalParty, setPoliticalParty] = useState(initialData?.political_party || '');
  const [showTitleDropdown, setShowTitleDropdown] = useState(false);
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  const [showDistrictDropdown, setShowDistrictDropdown] = useState(false);
  const [showTahsilDropdown, setShowTahsilDropdown] = useState(false);
  const [showPartyDropdown, setShowPartyDropdown] = useState(false);

  // Update form when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData) {
      if (initialData.title) setTitle(initialData.title);
      if (initialData.first_name) setFirstName(initialData.first_name);
      if (initialData.middle_name) setMiddleName(initialData.middle_name);
      if (initialData.last_name) setLastName(initialData.last_name);
      if (initialData.alternate_phone) setAlternatePhone(initialData.alternate_phone);
      if (initialData.email) setEmail(initialData.email);
      if (initialData.state) setState(initialData.state);
      if (initialData.district) setDistrict(initialData.district);
      if (initialData.tahsil) setTahsil(initialData.tahsil);
      if (initialData.designation) setDesignation(initialData.designation);
      if (initialData.political_party) setPoliticalParty(initialData.political_party);
    }
  }, [initialData]);

  const isValid = firstName.trim() && lastName.trim();

  const handleContinue = () => {
    if (isValid) {
      onContinue({
        title,
        first_name: firstName,
        middle_name: middleName,
        last_name: lastName,
        alternate_phone: alternatePhone,
        email: email || undefined,
        state: state || undefined,
        district: district || undefined,
        tahsil: tahsil || undefined,
        designation: designation || undefined,
        political_party: politicalParty || undefined,
      });
    }
  };

  const formatPhone = (phone: string) => {
    if (phone.length === 10) {
      return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
    }
    return phone;
  };

  const profileImageUrl = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAa6fFe0mp8tlobvePa9wu0LfRADyIdgIg7vQUKW51qIz2b-OVxWUEgTHDsoMj6xOhXunA06qVMy7oI_4cm-VRppWsqXqHUpkTkyfyqiSDlRgIxwHSz7m9H5AOkn52s_qtI1qCKKl0zFALrw6_HqSGu_vTcCjek6rH3MFUxUdWoquV02bIAJ_813io_Ejb_awNDcVi_8C9hhhFtweycZhaqlKul8oFz_MsWCRvKWiuMitUQXhOyx69N2VJDbCM74IeqjsFRfSBvm4w';

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile Details</Text>
          <Text style={styles.subtitle}>
            Complete your profile to customize your posters and banners.
          </Text>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Profile Photo Section */}
        <View style={styles.profilePhotoSection}>
          <View style={styles.profilePhotoContainer}>
            <View style={styles.profilePhoto}>
              <Image
                source={{ uri: profileImageUrl }}
                style={styles.profileImage}
              />
            </View>
            <TouchableOpacity style={styles.changePhotoButton}>
              <Camera size={18} color={COLORS.white} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity>
            <Text style={styles.changePhotoText}>Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Name Fields */}
        <View style={styles.section}>
          <View style={styles.rowContainer}>
            <View style={[styles.fieldGroup, styles.titleField]}>
              <Text style={styles.label}>Title</Text>
              <TouchableOpacity
                style={styles.selectWrapper}
                onPress={() => {
                  setShowTitleDropdown(!showTitleDropdown);
                  setShowStateDropdown(false);
                  setShowDistrictDropdown(false);
                  setShowTahsilDropdown(false);
                  setShowPartyDropdown(false);
                }}
                disabled={loading}
              >
                <Text style={styles.selectValue}>{title}</Text>
                <Text style={styles.selectArrow}>▼</Text>
              </TouchableOpacity>
              {showTitleDropdown && (
                <View style={styles.dropdown}>
                  {TITLES.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setTitle(t);
                        setShowTitleDropdown(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          t === title && styles.dropdownItemTextActive,
                        ]}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <View style={[styles.fieldGroup, styles.firstNameField]}>
              <Text style={styles.label}>First Name</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Amit"
                  placeholderTextColor={COLORS.gray}
                  value={firstName}
                  onChangeText={setFirstName}
                  editable={!loading}
                />
              </View>
            </View>
          </View>

          <View style={styles.rowContainer}>
            <View style={[styles.fieldGroup, styles.flex1]}>
              <Text style={styles.label}>Middle Name</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Kumar"
                  placeholderTextColor={COLORS.gray}
                  value={middleName}
                  onChangeText={setMiddleName}
                  editable={!loading}
                />
              </View>
            </View>

            <View style={[styles.fieldGroup, styles.flex1]}>
              <Text style={styles.label}>Surname</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Sharma"
                  placeholderTextColor={COLORS.gray}
                  value={lastName}
                  onChangeText={setLastName}
                  editable={!loading}
                />
              </View>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Contact Fields */}
        <View style={styles.section}>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={[styles.inputWrapper, styles.disabledInput]}>
              <Phone size={20} color={COLORS.gray} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={formatPhone(phone)}
                editable={false}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Alternate Phone</Text>
            <View style={styles.inputWrapper}>
              <Phone size={20} color={COLORS.gray} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Optional"
                placeholderTextColor={COLORS.gray}
                value={alternatePhone}
                onChangeText={setAlternatePhone}
                keyboardType="phone-pad"
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <Mail size={20} color={COLORS.gray} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="name@example.com"
                placeholderTextColor={COLORS.gray}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Location Details */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MapPin size={18} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Location Details</Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>State</Text>
            <TouchableOpacity
              style={styles.selectWrapper}
              onPress={() => {
                setShowStateDropdown(!showStateDropdown);
                setShowTitleDropdown(false);
                setShowDistrictDropdown(false);
                setShowTahsilDropdown(false);
                setShowPartyDropdown(false);
              }}
              disabled={loading}
            >
              <Text style={[styles.selectValue, !state && styles.placeholder]}>
                {state || 'Select State'}
              </Text>
              <Text style={styles.selectArrow}>▼</Text>
            </TouchableOpacity>
            {showStateDropdown && (
              <View style={styles.dropdown}>
                {STATES.map(s => (
                  <TouchableOpacity
                    key={s}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setState(s);
                      setShowStateDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        s === state && styles.dropdownItemTextActive,
                      ]}
                    >
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.rowContainer}>
            <View style={[styles.fieldGroup, styles.flex1]}>
              <Text style={styles.label}>District</Text>
              <TouchableOpacity
                style={styles.selectWrapper}
                onPress={() => {
                  setShowDistrictDropdown(!showDistrictDropdown);
                  setShowTitleDropdown(false);
                  setShowStateDropdown(false);
                  setShowTahsilDropdown(false);
                  setShowPartyDropdown(false);
                }}
                disabled={loading || !state}
              >
                <Text style={[styles.selectValue, !district && styles.placeholder]}>
                  {district || 'District'}
                </Text>
                <Text style={styles.selectArrow}>▼</Text>
              </TouchableOpacity>
              {showDistrictDropdown && (
                <View style={styles.dropdown}>
                  {DISTRICTS.map(d => (
                    <TouchableOpacity
                      key={d}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setDistrict(d);
                        setShowDistrictDropdown(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          d === district && styles.dropdownItemTextActive,
                        ]}
                      >
                        {d}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <View style={[styles.fieldGroup, styles.flex1]}>
              <Text style={styles.label}>Tahsil</Text>
              <TouchableOpacity
                style={styles.selectWrapper}
                onPress={() => {
                  setShowTahsilDropdown(!showTahsilDropdown);
                  setShowTitleDropdown(false);
                  setShowStateDropdown(false);
                  setShowDistrictDropdown(false);
                  setShowPartyDropdown(false);
                }}
                disabled={loading || !district}
              >
                <Text style={[styles.selectValue, !tahsil && styles.placeholder]}>
                  {tahsil || 'Tahsil'}
                </Text>
                <Text style={styles.selectArrow}>▼</Text>
              </TouchableOpacity>
              {showTahsilDropdown && (
                <View style={styles.dropdown}>
                  {TAHSILS.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setTahsil(t);
                        setShowTahsilDropdown(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          t === tahsil && styles.dropdownItemTextActive,
                        ]}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Professional Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Briefcase size={18} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Professional</Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Designation</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="e.g. District President"
                placeholderTextColor={COLORS.gray}
                value={designation}
                onChangeText={setDesignation}
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Political Party</Text>
            <TouchableOpacity
              style={styles.selectWrapper}
              onPress={() => {
                setShowPartyDropdown(!showPartyDropdown);
                setShowTitleDropdown(false);
                setShowStateDropdown(false);
                setShowDistrictDropdown(false);
                setShowTahsilDropdown(false);
              }}
              disabled={loading}
            >
              <Text style={[styles.selectValue, !politicalParty && styles.placeholder]}>
                {politicalParty || 'Select Party'}
              </Text>
              <Text style={styles.selectArrow}>▼</Text>
            </TouchableOpacity>
            {showPartyDropdown && (
              <View style={styles.dropdown}>
                {POLITICAL_PARTIES.map(party => (
                  <TouchableOpacity
                    key={party}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setPoliticalParty(party);
                      setShowPartyDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        party === politicalParty && styles.dropdownItemTextActive,
                      ]}
                    >
                      {party}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={styles.spacer} />
      </ScrollView>

      {/* Fixed Footer with Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, !isValid && styles.saveButtonDisabled]}
          onPress={handleContinue}
          disabled={!isValid || loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Text style={styles.saveButtonText}>Save Profile</Text>
              <Check size={20} color={COLORS.white} style={styles.checkIcon} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundDark,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.grayLight,
    lineHeight: 20,
  },
  errorContainer: {
    backgroundColor: 'rgba(236, 19, 73, 0.1)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 14,
    fontWeight: '500',
  },
  profilePhotoSection: {
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 8,
  },
  profilePhotoContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  profilePhoto: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: COLORS.white,
    borderWidth: 4,
    borderColor: COLORS.white,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  changePhotoButton: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.backgroundDark,
  },
  changePhotoText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  rowContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  titleField: {
    width: '30%',
  },
  firstNameField: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.grayMedium,
    marginBottom: 6,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  disabledInput: {
    opacity: 0.6,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '500',
  },
  selectWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectValue: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '500',
  },
  placeholder: {
    color: COLORS.gray,
  },
  selectArrow: {
    color: COLORS.gray,
    fontSize: 12,
  },
  dropdown: {
    backgroundColor: 'rgba(47, 27, 32, 0.95)',
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    maxHeight: 200,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  dropdownItemText: {
    color: COLORS.grayLight,
    fontSize: 14,
  },
  dropdownItemTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 8,
  },
  spacer: {
    height: 16,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
    backgroundColor: COLORS.backgroundDark,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 9999,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  checkIcon: {
    marginLeft: 8,
  },
});
