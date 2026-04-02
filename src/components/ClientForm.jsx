import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { format, parse } from 'date-fns';
import {
  clientService,
  agenceService,
  sectorActivityService,
  subActivityService,
  familySituationService,
  segmentService,
} from '@/services/api';
import { VALIDATION_MESSAGES, CLIENT_LIMITS, REGEX, SEXE_LABELS, CYCLE_LABELS, TYPE_CLIENT_LABELS, NATIONALITY_LABELS } from '@/constants';
import { calculateAge } from '@/utils/validation';
import './ClientForm.css';

const ClientForm = ({ clientId, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [agencies, setAgencies] = useState([]);
  const [segments, setSegments] = useState([]);
  const [sectorActivities, setSectorActivities] = useState([]);
  const [subActivities, setSubActivities] = useState([]);
  const [familySituations, setFamilySituations] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      clientType: 'PHYSIQUE',
      status: 'ACTIVE',
      segmentId: '',
      scoring: '',
      cin: '',
      firstName: '',
      lastName: '',
      companyName: '',
      registrationNumber: '',
      nationalId: '',
      dateOfBirth: '',
      nationality: 'MAR',
      taxIdentifier: '',
      sexe: 'MALE',
      email: '',
      primaryPhone: '',
      secondaryPhone: '',
      addressStreet: '',
      addressCity: '',
      addressPostal: '',
      addressCountry: '',
      agencyId: '',
      sectorActivityId: '',
      subActivityId: '',
      cycle: 'CYCLE_1',
      assignedManager: '',
      principalInterlocutor: '',
      familySituationId: '',
    },
  });

  const dateOfBirth = watch('dateOfBirth');
  const clientType = watch('clientType');

  // Loader les données initiales
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadingData(true);
        const [
          segmentsRes,
          agenciesRes,
          sectorRes,
          subActivityRes,
          familyRes,
        ] = await Promise.all([
          segmentService.getAllSegments(),
          agenceService.getAllAgences(),
          sectorActivityService.getAllSectorActivities(),
          subActivityService.getAllSubActivities(),
          familySituationService.getAllFamilySituations(),
        ]);

        setSegments(segmentsRes.data || []);
        setAgencies(agenciesRes.data || []);
        setSectorActivities(sectorRes.data || []);
        setSubActivities(subActivityRes.data || []);
        setFamilySituations(familyRes.data || []);

        // Si clientId est fourni, charger les données du client
        if (clientId) {
          const clientRes = await clientService.getClientById(clientId);
          const client = clientRes.data;
          reset({
            clientType: client.clientType || 'PHYSIQUE',
            status: client.status || 'ACTIVE',
            segmentId: client.segment?.id || '',
            scoring: client.scoring || '',
            cin: client.cin || '',
            firstName: client.firstName || '',
            lastName: client.lastName || '',
            companyName: client.companyName || '',
            registrationNumber: client.registrationNumber || '',
            nationalId: client.nationalId || '',
            dateOfBirth: client.dateOfBirth ? format(new Date(client.dateOfBirth), 'yyyy-MM-dd') : '',
            nationality: client.nationality || 'MAR',
            taxIdentifier: client.taxIdentifier || '',
            sexe: client.sexe || 'MALE',
            email: client.email || '',
            primaryPhone: client.primaryPhone || '',
            secondaryPhone: client.secondaryPhone || '',
            addressStreet: client.addressStreet || '',
            addressCity: client.addressCity || '',
            addressPostal: client.addressPostal || '',
            addressCountry: client.addressCountry || '',
            agencyId: client.agency?.id || '',
            sectorActivityId: client.sectorActivity?.id || '',
            subActivityId: client.subActivity?.id || '',
            cycle: client.cycle || 'CYCLE_1',
            assignedManager: client.assignedManager || '',
            principalInterlocutor: client.principalInterlocutor || '',
            familySituationId: client.familySituation?.id || '',
          });
        }
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement des données');
      } finally {
        setLoadingData(false);
      }
    };

    loadData();
  }, [clientId, reset]);

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError(null);

      const payload = {
        clientType: data.clientType,
        status: data.status,
        segment: { id: data.segmentId },
        scoring: data.scoring.trim(),
        cin: data.cin.trim(),
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        companyName: data.companyName.trim(),
        registrationNumber: data.registrationNumber.trim(),
        nationalId: data.nationalId.trim(),
        dateOfBirth: data.dateOfBirth,
        nationality: data.nationality,
        taxIdentifier: data.taxIdentifier.trim(),
        sexe: data.sexe,
        email: data.email.trim(),
        primaryPhone: data.primaryPhone.trim(),
        secondaryPhone: data.secondaryPhone.trim(),
        addressStreet: data.addressStreet.trim(),
        addressCity: data.addressCity.trim(),
        addressPostal: data.addressPostal.trim(),
        addressCountry: data.addressCountry.trim(),
        agency: { id: data.agencyId },
        sectorActivity: { id: data.sectorActivityId },
        subActivity: { id: data.subActivityId },
        cycle: data.cycle,
        assignedManager: data.assignedManager.trim(),
        principalInterlocutor: data.principalInterlocutor.trim(),
        familySituation: { id: data.familySituationId },
      };

      if (clientId) {
        await clientService.updateClient(clientId, payload);
      } else {
        await clientService.createClient(payload);
      }

      reset();
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return <div className="loading-spinner">Chargement du formulaire...</div>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="client-form-wrapper">
      {error && <div className="form-error-message">{error}</div>}

      {/* Section Type et Statut */}
      <fieldset className="form-section">
        <legend>Type & Statut Client</legend>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="clientType">Type de Client *</label>
            <select
              id="clientType"
              {...register('clientType', {
                required: VALIDATION_MESSAGES.REQUIRED,
              })}
              className={errors.clientType ? 'error' : ''}
            >
              <option value="PHYSIQUE">Client Physique</option>
              <option value="MORALE">Client Moral (Entreprise)</option>
            </select>
            {errors.clientType && <span className="error-text">{errors.clientType.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="status">Statut *</label>
            <select
              id="status"
              {...register('status', {
                required: VALIDATION_MESSAGES.REQUIRED,
              })}
              className={errors.status ? 'error' : ''}
            >
              <option value="ACTIVE">Actif</option>
              <option value="INACTIVE">Inactif</option>
              <option value="SUSPENDED">Suspendu</option>
            </select>
            {errors.status && <span className="error-text">{errors.status.message}</span>}
          </div>
        </div>
      </fieldset>

      {/* Section Identité Personnelle - Seulement pour clients PHYSIQUE */}
      {clientType === 'PHYSIQUE' && (
        <fieldset className="form-section">
          <legend>Identité Personnelle</legend>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">Prénom *</label>
              <input
                id="firstName"
                type="text"
                placeholder="Prénom"
                maxLength={CLIENT_LIMITS.FIRST_NAME}
                {...register('firstName', {
                  required: VALIDATION_MESSAGES.REQUIRED,
                  minLength: {
                    value: 2,
                    message: 'Le prénom doit contenir au moins 2 caractères',
                  },
                })}
                className={errors.firstName ? 'error' : ''}
              />
              {errors.firstName && <span className="error-text">{errors.firstName.message}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Nom *</label>
              <input
                id="lastName"
                type="text"
                placeholder="Nom"
                maxLength={CLIENT_LIMITS.LAST_NAME}
                {...register('lastName', {
                  required: VALIDATION_MESSAGES.REQUIRED,
                  minLength: {
                    value: 2,
                    message: 'Le nom doit contenir au moins 2 caractères',
                  },
                })}
                className={errors.lastName ? 'error' : ''}
              />
              {errors.lastName && <span className="error-text">{errors.lastName.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dateOfBirth">Date de Naissance *</label>
              <input
                id="dateOfBirth"
                type="date"
                {...register('dateOfBirth', {
                  required: VALIDATION_MESSAGES.REQUIRED,
                  validate: (value) => {
                    if (!value) return VALIDATION_MESSAGES.REQUIRED;
                    const age = calculateAge(new Date(value));
                    return age >= 18 || VALIDATION_MESSAGES.MIN_AGE;
                  },
                })}
                className={errors.dateOfBirth ? 'error' : ''}
              />
              {dateOfBirth && (
                <small className="hint-text">
                  Âge: {calculateAge(new Date(dateOfBirth))} ans
                </small>
              )}
              {errors.dateOfBirth && <span className="error-text">{errors.dateOfBirth.message}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="sexe">Sexe *</label>
              <select
                id="sexe"
                {...register('sexe', {
                  required: VALIDATION_MESSAGES.REQUIRED,
                })}
                className={errors.sexe ? 'error' : ''}
              >
                <option value="MALE">{SEXE_LABELS.MALE}</option>
                <option value="FEMALE">{SEXE_LABELS.FEMALE}</option>
                <option value="OTHER">{SEXE_LABELS.OTHER}</option>
              </select>
              {errors.sexe && <span className="error-text">{errors.sexe.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="nationality">Nationalité *</label>
              <select
                id="nationality"
                {...register('nationality', {
                  required: VALIDATION_MESSAGES.REQUIRED,
                })}
                className={errors.nationality ? 'error' : ''}
              >
                <option value="MAR">Maroc</option>
                <option value="FRA">France</option>
                <option value="ALG">Algérie</option>
                <option value="TUN">Tunisie</option>
                <option value="BEL">Belgique</option>
                <option value="CAN">Canada</option>
              </select>
              {errors.nationality && <span className="error-text">{errors.nationality.message}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="cin">CIN *</label>
              <input
                id="cin"
                type="text"
                placeholder="CIN / Numéro d'identité"
                maxLength={CLIENT_LIMITS.CIN}
                {...register('cin', {
                  required: VALIDATION_MESSAGES.REQUIRED,
                  pattern: {
                    value: REGEX.CIN,
                    message: 'Format CIN invalide',
                  },
                })}
                className={errors.cin ? 'error' : ''}
              />
              {errors.cin && <span className="error-text">{errors.cin.message}</span>}
            </div>
          </div>
        </fieldset>
      )}

      {/* Section Identification - Seulement pour clients MORALE */}
      {clientType === 'MORALE' && (
        <fieldset className="form-section">
          <legend>Identification Entreprise</legend>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="companyName">Nom Entreprise *</label>
              <input
                id="companyName"
                type="text"
                placeholder="Nom de la société"
                maxLength={CLIENT_LIMITS.COMPANY_NAME}
                {...register('companyName', {
                  required: VALIDATION_MESSAGES.REQUIRED,
                })}
                className={errors.companyName ? 'error' : ''}
              />
              {errors.companyName && <span className="error-text">{errors.companyName.message}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="registrationNumber">Numéro d'Immatriculation *</label>
              <input
                id="registrationNumber"
                type="text"
                placeholder="Matricule fiscal / Registre commerce"
                maxLength={CLIENT_LIMITS.REGISTRATION_NUMBER}
                {...register('registrationNumber', {
                  required: VALIDATION_MESSAGES.REQUIRED,
                })}
                className={errors.registrationNumber ? 'error' : ''}
              />
              {errors.registrationNumber && <span className="error-text">{errors.registrationNumber.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="nationalId">ID National</label>
              <input
                id="nationalId"
                type="text"
                placeholder="Numéro d'identité national"
                maxLength={CLIENT_LIMITS.NATIONAL_ID}
                {...register('nationalId')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="taxIdentifier">Identifiant Fiscal *</label>
              <input
                id="taxIdentifier"
                type="text"
                placeholder="Numéro fiscal"
                maxLength={CLIENT_LIMITS.TAX_IDENTIFIER}
                {...register('taxIdentifier', {
                  required: VALIDATION_MESSAGES.REQUIRED,
                })}
                className={errors.taxIdentifier ? 'error' : ''}
              />
              {errors.taxIdentifier && <span className="error-text">{errors.taxIdentifier.message}</span>}
            </div>
          </div>
        </fieldset>
      )}

      {/* Section Contact */}
      <fieldset className="form-section">
        <legend>Contact</legend>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              id="email"
              type="email"
              placeholder="email@exemple.com"
              maxLength={CLIENT_LIMITS.EMAIL}
              {...register('email', {
                required: VALIDATION_MESSAGES.REQUIRED,
                pattern: {
                  value: REGEX.EMAIL,
                  message: VALIDATION_MESSAGES.INVALID_EMAIL,
                },
              })}
              className={errors.email ? 'error' : ''}
            />
            {errors.email && <span className="error-text">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="primaryPhone">Téléphone Principal *</label>
            <input
              id="primaryPhone"
              type="tel"
              placeholder="+212 6xx xxx xxx"
              maxLength={CLIENT_LIMITS.PHONE}
              {...register('primaryPhone', {
                required: VALIDATION_MESSAGES.REQUIRED,
                pattern: {
                  value: REGEX.PHONE,
                  message: VALIDATION_MESSAGES.INVALID_PHONE,
                },
              })}
              className={errors.primaryPhone ? 'error' : ''}
            />
            {errors.primaryPhone && <span className="error-text">{errors.primaryPhone.message}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="secondaryPhone">Téléphone Secondaire</label>
            <input
              id="secondaryPhone"
              type="tel"
              placeholder="+212 6xx xxx xxx"
              maxLength={CLIENT_LIMITS.PHONE}
              {...register('secondaryPhone', {
                validate: (value) => {
                  if (!value) return true;
                  return REGEX.PHONE.test(value) || VALIDATION_MESSAGES.INVALID_PHONE;
                },
              })}
              className={errors.secondaryPhone ? 'error' : ''}
            />
            {errors.secondaryPhone && <span className="error-text">{errors.secondaryPhone.message}</span>}
          </div>
        </div>
      </fieldset>

      {/* Section Adresse */}
      <fieldset className="form-section">
        <legend>Adresse</legend>

        <div className="form-row">
          <div className="form-group full-width">
            <label htmlFor="addressStreet">Rue</label>
            <input
              id="addressStreet"
              type="text"
              placeholder="Rue et numéro"
              maxLength={CLIENT_LIMITS.ADDRESS_STREET}
              {...register('addressStreet')}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="addressCity">Ville</label>
            <input
              id="addressCity"
              type="text"
              placeholder="Ville"
              maxLength={CLIENT_LIMITS.ADDRESS_CITY}
              {...register('addressCity')}
            />
          </div>

          <div className="form-group">
            <label htmlFor="addressPostal">Code Postal</label>
            <input
              id="addressPostal"
              type="text"
              placeholder="Code postal"
              maxLength={CLIENT_LIMITS.ADDRESS_POSTAL}
              {...register('addressPostal')}
            />
          </div>

          <div className="form-group">
            <label htmlFor="addressCountry">Pays</label>
            <input
              id="addressCountry"
              type="text"
              placeholder="Pays"
              maxLength={CLIENT_LIMITS.ADDRESS_COUNTRY}
              {...register('addressCountry')}
            />
          </div>
        </div>
      </fieldset>

      {/* Section Catégorisation */}
      <fieldset className="form-section">
        <legend>Catégorisation & Segmentation</legend>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="segmentId">Segment *</label>
            <select
              id="segmentId"
              {...register('segmentId', {
                required: VALIDATION_MESSAGES.REQUIRED,
              })}
              className={errors.segmentId ? 'error' : ''}
            >
              <option value="">Sélectionner un segment</option>
              {segments.map((segment) => (
                <option key={segment.id} value={segment.id}>
                  {segment.name || segment.label}
                </option>
              ))}
            </select>
            {errors.segmentId && <span className="error-text">{errors.segmentId.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="scoring">Scoring</label>
            <input
              id="scoring"
              type="text"
              placeholder="Score"
              maxLength={CLIENT_LIMITS.SCORING}
              {...register('scoring')}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="cycle">Cycle *</label>
            <select
              id="cycle"
              {...register('cycle', {
                required: VALIDATION_MESSAGES.REQUIRED,
              })}
              className={errors.cycle ? 'error' : ''}
            >
              <option value="CYCLE_1">{CYCLE_LABELS.CYCLE_1}</option>
              <option value="CYCLE_2">{CYCLE_LABELS.CYCLE_2}</option>
              <option value="CYCLE_3">{CYCLE_LABELS.CYCLE_3}</option>
              <option value="CYCLE_4">{CYCLE_LABELS.CYCLE_4}</option>
            </select>
            {errors.cycle && <span className="error-text">{errors.cycle.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="agencyId">Agence *</label>
            <select
              id="agencyId"
              {...register('agencyId', {
                required: VALIDATION_MESSAGES.REQUIRED,
              })}
              className={errors.agencyId ? 'error' : ''}
            >
              <option value="">Sélectionner une agence</option>
              {agencies.map((agency) => (
                <option key={agency.id} value={agency.id}>
                  {agency.name || agency.label}
                </option>
              ))}
            </select>
            {errors.agencyId && <span className="error-text">{errors.agencyId.message}</span>}
          </div>
        </div>
      </fieldset>

      {/* Section Secteur d'Activité */}
      <fieldset className="form-section">
        <legend>Secteur d'Activité</legend>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="sectorActivityId">Secteur Principale *</label>
            <select
              id="sectorActivityId"
              {...register('sectorActivityId', {
                required: VALIDATION_MESSAGES.REQUIRED,
              })}
              className={errors.sectorActivityId ? 'error' : ''}
            >
              <option value="">Sélectionner un secteur</option>
              {sectorActivities.map((sector) => (
                <option key={sector.id} value={sector.id}>
                  {sector.name || sector.label}
                </option>
              ))}
            </select>
            {errors.sectorActivityId && <span className="error-text">{errors.sectorActivityId.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="subActivityId">Sous-secteur *</label>
            <select
              id="subActivityId"
              {...register('subActivityId', {
                required: VALIDATION_MESSAGES.REQUIRED,
              })}
              className={errors.subActivityId ? 'error' : ''}
            >
              <option value="">Sélectionner un sous-secteur</option>
              {subActivities.map((subActivity) => (
                <option key={subActivity.id} value={subActivity.id}>
                  {subActivity.name || subActivity.label}
                </option>
              ))}
            </select>
            {errors.subActivityId && <span className="error-text">{errors.subActivityId.message}</span>}
          </div>
        </div>
      </fieldset>

      {/* Section Situation Familiale */}
      <fieldset className="form-section">
        <legend>Situation Personnelle</legend>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="familySituationId">Situation Familiale</label>
            <select
              id="familySituationId"
              {...register('familySituationId')}
            >
              <option value="">Sélectionner une situation</option>
              {familySituations.map((situation) => (
                <option key={situation.id} value={situation.id}>
                  {situation.name || situation.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {clientType === 'MORALE' && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="assignedManager">Gestionnaire Assigné</label>
                <input
                  id="assignedManager"
                  type="text"
                  placeholder="ID du gestionnaire"
                  {...register('assignedManager')}
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="principalInterlocutor">Interlocuteur Principal</label>
                <input
                  id="principalInterlocutor"
                  type="text"
                  placeholder="ID de l'interlocuteur principal"
                  {...register('principalInterlocutor')}
                />
              </div>
            </div>
          </>
        )}
      </fieldset>

      {/* Boutons d'action */}
      <div className="form-actions">
        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
        >
          {loading ? 'Enregistrement...' : clientId ? 'Mettre à jour' : 'Créer'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
            disabled={loading}
          >
            Annuler
          </button>
        )}
      </div>
    </form>
  );
};

export default ClientForm;
