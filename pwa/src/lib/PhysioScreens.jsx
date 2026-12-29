import React, { useState, useEffect, useCallback } from 'react';
import { ChevronRight, Heart, Shield, Zap, BookOpen, Plus, ArrowLeft, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabase';
import { useAuthStore } from './authStore';
import { FALLBACK_ZONES, FALLBACK_SUBZONES, FALLBACK_EXERCISES } from './physioFallbackData';
import { getPhysioSVG, hasPhysioSVG } from './physioSVGLibrary';

// ============================================================================
// PHYSIO SCREEN - HOME
// ============================================================================
export function PhysioScreen() {
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const [zones, setZones] = useState([]);
  const [activeProgram, setActiveProgram] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('[Physio] Loading zones from Supabase...');
        const { data: zonesData, error: zonesError } = await supabase
          .from('physio_zones')
          .select('*')
          .order('ordre', { ascending: true });

        if (zonesError) {
          console.warn('[Physio] Error loading zones from DB:', zonesError);
          console.log('[Physio] Using fallback zones instead');
          setZones(FALLBACK_ZONES);
        } else if (zonesData && zonesData.length > 0) {
          console.log('[Physio] Loaded', zonesData.length, 'zones from DB');
          setZones(zonesData);
        } else {
          console.warn('[Physio] No zones found in DB, using fallback');
          setZones(FALLBACK_ZONES);
        }

        if (profile?.id) {
          const { data: programData, error: programError } = await supabase
            .from('physio_programs')
            .select('*')
            .eq('user_id', profile.id)
            .eq('is_active', true)
            .maybeSingle();

          if (programError && programError.code !== 'PGRST116') {
            console.warn('[Physio] Error loading active program:', programError);
          } else {
            setActiveProgram(programData || null);
          }
        }
      } catch (error) {
        console.error('[Physio] Unexpected error loading physio data:', error);
        // Always fallback to static zones on any error
        setZones(FALLBACK_ZONES);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [profile?.id]);

  if (loading) {
    return (
      <div className="page-stack">
        <div className="page-title"><h1>Physio</h1></div>
        <div className="skeleton-list" role="status">
          <div className="skeleton skeleton-heading" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-title"><h1>Physio</h1></div>

      {activeProgram && (
        <section className="card" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(29, 78, 216, 0.1) 100%)', borderColor: '#3b82f6' }}>
          <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ color: '#93c5fd', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.25rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Programme actif
              </p>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{activeProgram.name}</h2>
              <p style={{ color: '#d1d5db', fontSize: '0.875rem' }}>Fréquence: {activeProgram.frequency}</p>
            </div>
            <div style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#86efac', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
              ACTIF
            </div>
          </div>
          <button
            onClick={() => navigate(`/physio/zones/${activeProgram.id}`)}
            className="button primary"
            style={{ marginTop: '1rem', width: '100%' }}
          >
            Continuer →
          </button>
        </section>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <section className="card">
          <Shield size={20} style={{ color: '#fb923c', marginBottom: '0.5rem' }} />
          <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Zones</p>
          <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{zones.length}</p>
        </section>
        <section className="card">
          <Zap size={20} style={{ color: '#facc15', marginBottom: '0.5rem' }} />
          <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Programmes</p>
          <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>0</p>
        </section>
      </div>

      <button
        onClick={() => zones.length > 0 && navigate(`/physio/zones/${zones[0].id}`)}
        className="button primary"
        disabled={zones.length === 0}
        style={{ 
          width: '100%', 
          marginBottom: '1.5rem',
          opacity: zones.length === 0 ? 0.5 : 1,
          cursor: zones.length === 0 ? 'not-allowed' : 'pointer',
        }}
        title={zones.length === 0 ? 'Chargement des zones...' : 'Créer un nouveau programme de physio'}
      >
        <Plus size={20} style={{ marginRight: '0.5rem' }} />
        Créer un programme
      </button>

      <h3 style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#d1d5db', marginBottom: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        Zones du corps
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
        {zones.map((zone) => (
          <button
            key={zone.id}
            onClick={() => navigate(`/physio/zones/${zone.id}`)}
            className="card"
            style={{ background: 'linear-gradient(135deg, rgba(51, 65, 85, 0.5), rgba(30, 41, 59, 0.8))', borderColor: '#475569', cursor: 'pointer', textAlign: 'left' }}
          >
            <div
              style={{
                width: '2.5rem',
                height: '2.5rem',
                borderRadius: '0.5rem',
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                background: `${zone.color}20`,
                color: zone.color,
              }}
            >
              {zone.icon}
            </div>
            <h4 style={{ fontWeight: '600', fontSize: '0.875rem' }}>{zone.name}</h4>
            <ChevronRight size={16} style={{ color: '#6b7280', marginTop: '0.5rem' }} />
          </button>
        ))}
      </div>

      <h3 style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#d1d5db', marginBottom: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        Conseils
      </h3>
      <section className="card" style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Heart style={{ color: '#ef4444', flexShrink: 0, marginTop: '0.125rem' }} size={18} />
          <div>
            <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#fca5a5' }}>Important</p>
            <p style={{ fontSize: '0.75rem', color: '#d1d5db', marginTop: '0.25rem' }}>
              Ces exercices complètent une prise en charge professionnelle. Consultez un professionnel de santé.
            </p>
          </div>
        </div>
      </section>

      <section className="card" style={{ background: 'rgba(59, 130, 246, 0.1)', borderColor: 'rgba(59, 130, 246, 0.3)', marginTop: '0.75rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Shield style={{ color: '#60a5fa', flexShrink: 0, marginTop: '0.125rem' }} size={18} />
          <div>
            <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#93c5fd' }}>Sécurité</p>
            <p style={{ fontSize: '0.75rem', color: '#d1d5db', marginTop: '0.25rem' }}>
              Arrêtez si douleur aigüe. Respectez vos limites et progressez graduellement.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// PHYSIO ZONES SCREEN
// ============================================================================
export function PhysioZonesScreen({ zoneId }) {
  const navigate = useNavigate();
  const [zone, setZone] = useState(null);
  const [subzones, setSubzones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('[Physio] Loading zone:', zoneId);
        const { data: zoneData, error: zoneError } = await supabase
          .from('physio_zones')
          .select('*')
          .eq('id', zoneId)
          .single();

        if (zoneError) {
          console.warn('[Physio] Error loading zone from DB:', zoneError);
          // Try to find zone in fallback data
          const fallbackZone = FALLBACK_ZONES.find(z => z.id === zoneId);
          if (fallbackZone) {
            setZone(fallbackZone);
          } else {
            throw zoneError;
          }
        } else {
          setZone(zoneData);
        }

        const { data: subzoneData, error: subzoneError } = await supabase
          .from('physio_subzones')
          .select('*')
          .eq('zone_id', zoneId)
          .order('ordre', { ascending: true });

        if (subzoneError) {
          console.warn('[Physio] Error loading subzones from DB:', subzoneError);
          // Use fallback subzones
          const fallbackSubzones = FALLBACK_SUBZONES[zoneId] || [];
          if (fallbackSubzones.length > 0) {
            console.log('[Physio] Using fallback subzones for zone', zoneId);
            setSubzones(fallbackSubzones);
          } else {
            throw subzoneError;
          }
        } else {
          setSubzones(subzoneData || []);
        }
      } catch (error) {
        console.error('[Physio] Error loading zone:', error);
        setZone(null);
        setSubzones([]);
      } finally {
        setLoading(false);
      }
    };

    if (zoneId) loadData();
  }, [zoneId]);

  if (loading) {
    return (
      <div className="page-stack">
        <div className="page-title">
          <button className="button secondary icon-button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
          </button>
          <h1>Chargement...</h1>
        </div>
        <div className="skeleton-list"><div className="skeleton skeleton-card" /></div>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-title">
        <button className="button secondary icon-button" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
        </button>
        <h1>{zone?.name}</h1>
      </div>

      <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
        {subzones.map((subzone) => {
          const svgData = getPhysioSVG(subzone.id);
          return (
            <button
              key={subzone.id}
              onClick={() => navigate(`/physio/subzones/${subzone.id}`)}
              className="card"
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                gap: '0.75rem',
                alignItems: 'center',
                transition: 'all 0.15s ease',
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
              onTouchStart={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onTouchEnd={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              {/* SVG Illustration */}
              {svgData && (
                <div
                  style={{
                    width: '72px',
                    height: '88px',
                    flexShrink: 0,
                    background: 'radial-gradient(ellipse at center, #132238 0%, #0A1628 100%)',
                    border: '1px solid #1E3350',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                  dangerouslySetInnerHTML={{ __html: svgData.svg }}
                />
              )}

              {/* Text Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{subzone.name}</h3>
                <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>{subzone.description}</p>
              </div>

              {/* Chevron */}
              <ChevronRight size={20} style={{ color: '#6b7280', flexShrink: 0 }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// PHYSIO SUBZONES SCREEN
// ============================================================================
export function PhysioSubzonesScreen({ subzoneId }) {
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const [subzone, setSubzone] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedExercises, setSelectedExercises] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: subzoneData, error: subzoneError } = await supabase
          .from('physio_subzones')
          .select('*')
          .eq('id', subzoneId)
          .single();

        if (subzoneError) throw subzoneError;
        setSubzone(subzoneData);

        const { data: exerciseData, error: exerciseError } = await supabase
          .from('physio_exercises')
          .select('*')
          .eq('subzone_id', subzoneId)
          .order('ordre', { ascending: true });

        if (exerciseError) throw exerciseError;
        setExercises(exerciseData || []);
      } catch (error) {
        console.error('Error loading subzone:', error);
      } finally {
        setLoading(false);
      }
    };

    if (subzoneId) loadData();
  }, [subzoneId]);

  const handleCreateProgram = async () => {
    if (selectedExercises.length === 0 || !subzone) return;

    try {
      // Create program
      const { data: program, error: programError } = await supabase
        .from('physio_programs')
        .insert({
          user_id: profile.id,
          name: `Programme ${subzone.name}`,
          zone_id: subzone.zone_id,
          subzone_id: subzone.id,
          frequency: 'Quotidienne',
          is_active: true,
        })
        .select()
        .single();

      if (programError) throw programError;

      // Add exercises to program
      const programExercises = selectedExercises.map((exerciseId, index) => ({
        program_id: program.id,
        exercise_id: exerciseId,
        ordre: index,
      }));

      const { error: exerciseError } = await supabase
        .from('physio_program_exercises')
        .insert(programExercises);

      if (exerciseError) throw exerciseError;

      navigate(`/physio/zones/${program.id}`);
    } catch (error) {
      console.error('Error creating program:', error);
    }
  };

  if (loading) {
    return (
      <div className="page-stack">
        <div className="skeleton-list"><div className="skeleton skeleton-card" /></div>
      </div>
    );
  }

  const steps = [
    {
      title: 'Exercices',
      description: 'Sélectionnez les exercices',
    },
    {
      title: 'Fréquence',
      description: 'Choisissez la fréquence',
    },
    {
      title: 'Résumé',
      description: 'Vérifiez votre programme',
    },
  ];

  return (
    <div className="page-stack">
      <div className="page-title">
        <button className="button secondary icon-button" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
        </button>
        <h1>{subzone?.name}</h1>
      </div>

      {/* Step Indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        {steps.map((step, index) => (
          <React.Fragment key={index}>
            <button
              onClick={() => setCurrentStep(index)}
              className="button"
              style={{
                width: '2.5rem',
                height: '2.5rem',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                background: index <= currentStep ? '#3b82f6' : '#475569',
                color: 'white',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {index + 1}
            </button>
            {index < steps.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: '2px',
                  background: index < currentStep ? '#3b82f6' : '#475569',
                }}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step Content */}
      {currentStep === 0 && (
        <>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.125rem', fontWeight: '600' }}>
            Sélectionnez les exercices
          </h2>
          <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
            {exercises.map((exercise) => (
              <section
                key={exercise.id}
                className="card"
                onClick={() => {
                  setSelectedExercises(
                    selectedExercises.includes(exercise.id)
                      ? selectedExercises.filter((id) => id !== exercise.id)
                      : [...selectedExercises, exercise.id]
                  );
                }}
                style={{
                  cursor: 'pointer',
                  border: selectedExercises.includes(exercise.id) ? '2px solid #3b82f6' : undefined,
                  background: selectedExercises.includes(exercise.id)
                    ? 'rgba(59, 130, 246, 0.1)'
                    : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{exercise.name}</h3>
                    <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.5rem' }}>
                      {exercise.name_en}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      {exercise.type} • {exercise.duration}
                    </p>
                  </div>
                  <div
                    style={{
                      width: '1.5rem',
                      height: '1.5rem',
                      borderRadius: '0.375rem',
                      border: '2px solid #d1d5db',
                      background: selectedExercises.includes(exercise.id) ? '#3b82f6' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 'bold',
                      flexShrink: 0,
                    }}
                  >
                    {selectedExercises.includes(exercise.id) ? '✓' : ''}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      {currentStep === 1 && (
        <>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.125rem', fontWeight: '600' }}>
            Fréquence du programme
          </h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {['Quotidienne', 'Tous les 2 jours', '3 fois par semaine', 'Hebdomadaire'].map((freq) => (
              <button
                key={freq}
                className="card"
                onClick={() => {}}
                style={{ cursor: 'pointer', textAlign: 'left' }}
              >
                {freq}
              </button>
            ))}
          </div>
        </>
      )}

      {currentStep === 2 && (
        <>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.125rem', fontWeight: '600' }}>
            Résumé du programme
          </h2>
          <section className="card" style={{ marginBottom: '1.5rem' }}>
            <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Zone</p>
            <p style={{ fontWeight: '600', marginBottom: '1rem' }}>{subzone?.name}</p>
            <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Exercices sélectionnés</p>
            <p style={{ fontWeight: '600', marginBottom: '1rem' }}>{selectedExercises.length} exercices</p>
            <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Fréquence</p>
            <p style={{ fontWeight: '600' }}>Quotidienne</p>
          </section>
        </>
      )}

      {/* Navigation Buttons */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem' }}>
        {currentStep > 0 && (
          <button
            onClick={() => setCurrentStep(currentStep - 1)}
            className="button secondary"
            style={{ flex: 1 }}
          >
            Précédent
          </button>
        )}
        {currentStep < steps.length - 1 && (
          <button
            onClick={() => setCurrentStep(currentStep + 1)}
            className="button primary"
            style={{ flex: 1 }}
            disabled={currentStep === 0 && selectedExercises.length === 0}
          >
            Suivant
          </button>
        )}
        {currentStep === steps.length - 1 && (
          <button
            onClick={handleCreateProgram}
            className="button primary"
            style={{ width: '100%' }}
          >
            Créer le programme
          </button>
        )}
      </div>
    </div>
  );
}
