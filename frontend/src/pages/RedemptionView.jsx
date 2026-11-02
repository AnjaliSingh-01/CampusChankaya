import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Card from '../components/Card';
import { Sparkles, CheckCircle2, Clock, Calendar, ArrowRight, ShieldCheck, BookOpen } from 'lucide-react';

export const RedemptionView = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const res = await client.get('/redemption/my-plans');
      setPlans(res.data);
    } catch (err) {
      console.error('Failed to load redemption plans', err);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (planId, skillId) => {
    try {
      await client.patch(`/redemption/complete/${planId}`);
      alert('Congratulations! Remediation schedule marked complete. Re-attempt token unlocked.');
      fetchPlans();
    } catch (err) {
      alert('Failed to update plan status.');
    }
  };

  return (
    <div className="h-full overflow-y-auto custom-scrollbar max-w-5xl mx-auto px-4 py-6 space-y-6 font-sans">
      {/* Banner */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-300">
            Automated Academic Remediation
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-2 flex items-center gap-2 tracking-tight">
            AI Redemption Roadmaps <Sparkles className="w-6 h-6 text-amber-600" />
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl">
            When an assessment score falls below cutoff, CampusChanakya generates a targeted 3-day study plan to reinforce conceptual weak spots before unlocking re-tests.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading your remediation schedules...</div>
      ) : plans.length === 0 ? (
        <Card title="No Active Remediation Plans" icon={ShieldCheck}>
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-lg font-extrabold text-slate-900">You are all clear!</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Either all attempted skill assessments were successfully verified above cutoff, or you have not taken an assessment yet.
            </p>
            <button
              onClick={() => navigate('/student')}
              className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              Browse Available Skills
            </button>
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          {plans.map((plan) => {
            let parsedRoadmap = null;
            try {
              parsedRoadmap = JSON.parse(plan.roadmapJson);
            } catch (e) {
              console.error('Failed to parse roadmap JSON', e);
            }

            return (
              <Card
                key={plan.id}
                title={`3-Day Remediation: ${plan.assessment?.skill?.name || 'Java OOP'}`}
                subtitle={`Identified Weak Topics: ${plan.weakTags}`}
                icon={Sparkles}
                action={
                  plan.completed ? (
                    <span className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                      Roadmap Completed
                    </span>
                  ) : (
                    <button
                      onClick={() => handleComplete(plan.id, plan.assessment?.skill?.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all"
                    >
                      Mark Completed &amp; Re-attempt
                    </button>
                  )
                }
              >
                {parsedRoadmap?.schedule && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                    {parsedRoadmap.schedule.map((day) => (
                      <div
                        key={day.day}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs text-amber-800 font-extrabold mb-1">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" /> Day {day.day}
                            </span>
                            <span className="flex items-center gap-1 text-slate-500 font-normal">
                              <Clock className="w-3 h-3" /> {day.estHours} hrs
                            </span>
                          </div>
                          <h4 className="text-sm font-extrabold text-slate-900">{day.title}</h4>
                          <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">{day.focus}</p>

                          <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                            {day.tasks.map((task, idx) => (
                              <li key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                                <span className="text-emerald-600 font-bold">•</span>
                                {task}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {plan.completed && (
                  <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-emerald-700 font-bold">
                      Re-attempt unlocked! You can now retake this skill assessment.
                    </span>
                    <button
                      onClick={() => navigate(`/assessment/${plan.assessment?.skill?.id}`)}
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                    >
                      Retake Test Now <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RedemptionView;
