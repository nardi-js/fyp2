import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  MapPin,
  Clock,
  TrendingUp,
  ExternalLink,
  Lock,
  Award,
} from "lucide-react";
import { Link } from "react-router-dom";
import { jobService } from "../../services/job-recommendation/jobService";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import toast from "react-hot-toast";

const PAGE_SIZE = 20;
const MIN_COMPLETED_SKILLS = 20;

const sortJobsByMatch = (items) => {
  return [...items].sort((a, b) => {
    const matchDiff = (b.matchPercentage || 0) - (a.matchPercentage || 0);
    if (matchDiff !== 0) return matchDiff;
    return (b.postedDate?.getTime?.() || 0) - (a.postedDate?.getTime?.() || 0);
  });
};

const transformRecommendations = (data) => {
  if (!data || !Array.isArray(data.results)) {
    return { jobs: [], totalJobs: 0, hasMore: false };
  }

  const jobs = data.results.map((job) => {
    const matchedSkills =
      Array.isArray(job.matchedSkills) ? job.matchedSkills : [];
    const missingSkills =
      Array.isArray(job.missingSkills) ? job.missingSkills : [];
    const jobRequiredSkills = matchedSkills.length + missingSkills.length;
    const matchScore = typeof job.percentage === "number" ? job.percentage : 0;

    return {
      id: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      type: "Full-time",
      category: job.category || "Technology",
      salary: job.salary,
      matchPercentage: Math.round(matchScore),
      matchedSkills,
      matchedCount: matchedSkills.length,
      missingSkills,
      jobRequiredSkills, // Total skills yang job requirement
      applyLink: job.applyUrl || "#",
      postedDate: job.postedAt ? new Date(job.postedAt) : new Date(),
    };
  });

  return {
    jobs: sortJobsByMatch(jobs),
    totalJobs: data.total || jobs.length,
    hasMore: Boolean(data.hasMore),
  };
};

const Jobs = () => {
  const initialCache = jobService.peekRecommendations({
    page: 1,
    limit: PAGE_SIZE,
  });
  const initialData = transformRecommendations(initialCache);
  const [jobs, setJobs] = useState(initialData.jobs);
  const [loading, setLoading] = useState(initialData.jobs.length === 0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(
    initialData.jobs.length ? initialData.hasMore : true,
  );
  const [totalJobs, setTotalJobs] = useState(initialData.totalJobs);
  const [completedSkillsCount, setCompletedSkillsCount] = useState(0);
  const [hasAccess, setHasAccess] = useState(true);
  const loadMoreRef = useRef(null);

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    try {
      setLoading(true);
      const data = await jobService.getRecommendations({
        page: 1,
        limit: PAGE_SIZE,
        force: true,
      });

      // Check if backend locked the access
      if (data?.locked === true) {
        setCompletedSkillsCount(data.completedSkillsCount || 0);
        setHasAccess(false);
        setLoading(false);
        return;
      }

      // Check completed skills count from response
      const completedCount = data?.completedSkillsCount || 0;
      setCompletedSkillsCount(completedCount);

      if (completedCount < MIN_COMPLETED_SKILLS) {
        setHasAccess(false);
        setLoading(false);
        return;
      }

      setHasAccess(true);
      hydrateJobsFromResponse(data, { append: false });
      setPage(1);
    } catch (error) {
      console.error("❌ Failed to check access:", error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  const hydrateJobsFromResponse = (data, { append }) => {
    const {
      jobs: transformedJobs,
      totalJobs: total,
      hasMore: more,
    } = transformRecommendations(data);

    setJobs((prev) => {
      if (!append) return sortJobsByMatch(transformedJobs);
      const existingIds = new Set(prev.map((item) => item.id));
      const merged = [...prev];
      transformedJobs.forEach((item) => {
        if (!existingIds.has(item.id)) {
          merged.push(item);
        }
      });
      return sortJobsByMatch(merged);
    });

    setTotalJobs(total);
    setHasMore(more);
  };

  const fetchJobs = async ({ page: nextPage, append, showLoader = true }) => {
    try {
      if (append) setLoadingMore(true);
      else if (showLoader) setLoading(true);

      const data = await jobService.getRecommendations({
        page: nextPage,
        limit: PAGE_SIZE,
        force: nextPage === 1,
      });

      // Transform data from backend to match expected format
      if (data && data.results && Array.isArray(data.results)) {
        hydrateJobsFromResponse(data, { append });
        setPage(nextPage);
      } else {
        setJobs([]);
      }
    } catch (error) {
      console.error("❌ Failed to fetch jobs:", error);
      toast.error("Failed to load jobs. Please try again later.");
      if (!append) setJobs([]);
    } finally {
      if (showLoader) {
        setLoading(false);
      }
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry.isIntersecting) return;
        if (loading || loadingMore || !hasMore) return;
        fetchJobs({ page: page + 1, append: true });
      },
      { rootMargin: "200px 0px", threshold: 0 },
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, page]);

  if (loading) {
    return <LoadingSpinner message="Loading jobs..." />;
  }

  // Show locked screen if user doesn't have enough completed skills
  if (!hasAccess) {
    return (
      <div className="p-6 lg:p-8 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 mb-4">
              <Lock className="w-12 h-12 text-white" />
            </div>
          </div>

          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
            Unlock Job Recommendations
          </h1>

          <p className="text-xl text-gray-600 mb-2">
            Complete more skills to unlock this feature!
          </p>

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-slate-100 rounded-full">
              <Award className="w-5 h-5 text-teal-600" />
              <span className="text-lg font-semibold text-slate-700">
                {completedSkillsCount} / {MIN_COMPLETED_SKILLS} Skills Completed
              </span>
            </div>
          </div>

          <div className="max-w-md mx-auto mb-8">
            <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${(completedSkillsCount / MIN_COMPLETED_SKILLS) * 100}%`,
                }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-teal-500 to-sky-500 rounded-full"
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {MIN_COMPLETED_SKILLS - completedSkillsCount} more skills needed
            </p>
          </div>

          <div className="bg-white border-2 border-slate-200 rounded-xl p-6 max-w-md mx-auto mb-6">
            <h3 className="font-semibold text-lg mb-3 text-slate-800">
              Why 20 Skills?
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              To provide you with accurate and relevant job recommendations, we
              need to understand your skill set better. Complete at least{" "}
              <span className="font-semibold text-teal-600">
                {MIN_COMPLETED_SKILLS} skills
              </span>{" "}
              to help us match you with the perfect opportunities! 🎯
            </p>
          </div>

          <Link
            to="/skills"
            className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-teal-500 to-sky-500 text-white rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition-all"
          >
            <Award className="w-5 h-5" />
            Start Learning Skills
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-teal-500 to-sky-500 bg-clip-text text-transparent">
          Job Recommendations
        </h1>
        <p className="text-gray-600">
          Find opportunities that match your skills ({totalJobs || jobs.length}{" "}
          jobs available)
        </p>
      </motion.div>

      <div className="space-y-4">
        {jobs.map((job, index) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className="game-card p-5 rounded-xl hover:scale-[1.005] transition-all">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Left Side - Job Info */}
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    {/* Match Score Circle */}
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-500 to-sky-500 text-white flex items-center justify-center flex-shrink-0">
                      <span className="text-lg font-bold">
                        {job.matchPercentage}%
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-bold mb-1 break-words line-clamp-2">
                        {job.title}
                      </h3>
                      <p className="text-gray-600 mb-2 truncate">
                        {job.company}
                      </p>

                      <div className="flex flex-wrap gap-3 text-xs text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3" />
                          <span>{job.type}</span>
                        </div>
                        {job.category && (
                          <div className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            <span>{job.category}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>
                            {new Date(job.postedDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Matched Skills */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs font-semibold text-slate-500 uppercase">
                          Matched
                        </span>
                        {(job.matchedSkills?.length || 0) > 0 ?
                          <div className="flex flex-wrap gap-1.5">
                            {job.matchedSkills.slice(0, 5).map((skill, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700"
                              >
                                ✓ {skill}
                              </span>
                            ))}
                            {job.matchedSkills.length > 5 && (
                              <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700">
                                +{job.matchedSkills.length - 5} more
                              </span>
                            )}
                          </div>
                        : <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-500">
                            None yet
                          </span>
                        }
                      </div>

                      {/* Missing Skills */}
                      {(job.missingSkills?.length || 0) > 0 && (
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="text-xs font-semibold text-slate-500 uppercase">
                            Missing
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {job.missingSkills.slice(0, 5).map((skill, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-700"
                              >
                                ✕ {skill}
                              </span>
                            ))}
                            {job.missingSkills.length > 5 && (
                              <span className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-700">
                                +{job.missingSkills.length - 5} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Salary Info */}
                      {job.salary && (
                        <div className="text-sm font-semibold text-game-gold">
                          {job.salary}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Side - Actions */}
                <div className="flex flex-col justify-center gap-3 lg:w-48 lg:border-l lg:border-white/10 lg:pl-4">
                  {/* Match Info */}
                  <div className="text-xs text-gray-600">
                    <div className="mb-1">
                      Matched: {job.matchedCount}/{job.jobRequiredSkills} skills
                    </div>
                    {job.matchedSkills && job.matchedSkills.length > 0 && (
                      <div className="text-emerald-600">
                        ✓ {job.matchedCount} matches
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2">
                    <a
                      href={job.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded-lg text-sm font-semibold text-center text-white transition-all flex items-center justify-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="w-3 h-3" />
                      Apply
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {hasMore && jobs.length > 0 && (
        <div className="mt-8 flex flex-col items-center">
          <div ref={loadMoreRef} className="h-10 w-full" aria-hidden="true" />
          {loadingMore && (
            <div className="text-sm text-slate-500">Loading more...</div>
          )}
        </div>
      )}

      {jobs.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">
            No job recommendations available
          </p>
          <p className="text-gray-500 mt-2">
            Complete more skills to get better recommendations
          </p>
        </div>
      )}
    </div>
  );
};

export default Jobs;
