import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  categoryService,
  initData,
  jobService,
  packageService,
  requestService,
  resetDemoData,
  reviewService,
} from "../services/dataService.js";
import { conversationService } from "../services/conversationService.js";
import { getQuota } from "../utils/quota.js";

const DataContext = createContext(null);

// پروژه ردشده توسط ادمین در بخش‌های عمومی سایت نمایش داده نمی‌شود
const isPublicJob = (job) => job.moderation !== "rejected";
// نظر بدون وضعیت یا تأییدشده در صفحه اصلی نمایش داده می‌شود
const isApprovedReview = (review) => !review.status || review.status === "approved";

export function DataProvider({ children }) {
  const [allJobs, setAllJobs] = useState(() => {
    initData();
    return jobService.getAll();
  });
  const [allReviews, setAllReviews] = useState(() => reviewService.getAll());
  const [requests, setRequests] = useState(() => requestService.getAll());
  const [conversations, setConversations] = useState(() => conversationService.getAll());
  const categories = useMemo(() => categoryService.getAll(), []);
  const packages = useMemo(() => packageService.getAll(), []);

  const jobs = useMemo(() => allJobs.filter(isPublicJob), [allJobs]);
  const reviews = useMemo(() => allReviews.filter(isApprovedReview), [allReviews]);

  const refreshJobs = useCallback(() => setAllJobs(jobService.getAll()), []);
  const refreshRequests = useCallback(() => setRequests(requestService.getAll()), []);
  const refreshConversations = useCallback(
    () => setConversations(conversationService.getAll()),
    []
  );

  // بعد از عملیات پنل ادمین، همه داده‌ها دوباره از حافظه خوانده می‌شوند
  const reloadAll = useCallback(() => {
    setAllJobs(jobService.getAll());
    setAllReviews(reviewService.getAll());
    setRequests(requestService.getAll());
    setConversations(conversationService.getAll());
  }, []);

  const addJob = useCallback(
    (job) => {
      const created = jobService.add(job);
      refreshJobs();
      return created;
    },
    [refreshJobs]
  );

  const updateJob = useCallback(
    (id, changes) => {
      jobService.update(id, changes);
      refreshJobs();
    },
    [refreshJobs]
  );

  const removeJob = useCallback(
    (id) => {
      jobService.remove(id);
      refreshJobs();
    },
    [refreshJobs]
  );

  // ارسال درخواست: بررسی بسته نبودن پروژه، تکراری بودن و سهمیه روی داده‌های تازه انجام می‌شود
  const sendRequest = useCallback(({ job, freelancer, price, durationDays, message }) => {
    const freshJob = jobService.getById(job.id);
    if (!freshJob || freshJob.moderation === "rejected") return { ok: false, error: "closed" };
    if (freshJob.status && freshJob.status !== "open") return { ok: false, error: "closed" };

    const all = requestService.getAll();
    const duplicate = all.some(
      (r) => String(r.jobId) === String(job.id) && r.freelancerId === freelancer.id
    );
    if (duplicate) return { ok: false, error: "duplicate" };

    if (getQuota(freelancer, all).remaining <= 0) return { ok: false, error: "quota" };

    const created = requestService.add({
      jobId: job.id,
      employerId: freshJob.employerId,
      freelancerId: freelancer.id,
      price,
      durationDays,
      message,
    });
    if (!created) return { ok: false, error: "storage" };

    setRequests(requestService.getAll());
    return { ok: true, request: created };
  }, []);

  const updateRequest = useCallback(
    (id, changes) => {
      const updated = requestService.update(id, changes);
      refreshRequests();
      return updated;
    },
    [refreshRequests]
  );

  // تصمیم کارفرما درباره یک درخواست: decision = "accepted" یا "rejected"
  const decideRequest = useCallback((requestId, decision, employerId) => {
    const request = requestService.getById(requestId);
    if (!request || request.employerId !== employerId) return { ok: false, error: "notFound" };
    if (request.status !== "pending") return { ok: false, error: "alreadyDecided" };

    const decidedAt = new Date().toISOString();

    if (decision === "rejected") {
      if (!requestService.update(requestId, { status: "rejected", decidedAt })) {
        return { ok: false, error: "storage" };
      }
      setRequests(requestService.getAll());
      return { ok: true };
    }

    const job = jobService.getById(request.jobId);
    if (!job || job.employerId !== employerId) return { ok: false, error: "notFound" };
    if (job.status && job.status !== "open") return { ok: false, error: "jobTaken" };

    if (!requestService.update(requestId, { status: "accepted", decidedAt })) {
      return { ok: false, error: "storage" };
    }
    jobService.update(job.id, {
      status: "inProgress",
      acceptedRequestId: request.id,
      freelancerId: request.freelancerId,
    });
    const conversation = conversationService.create({
      requestId: request.id,
      jobId: job.id,
      employerId,
      freelancerId: request.freelancerId,
    });

    setRequests(requestService.getAll());
    setAllJobs(jobService.getAll());
    setConversations(conversationService.getAll());

    if (!conversation) return { ok: false, error: "storage" };
    return { ok: true, conversation };
  }, []);

  const completeJob = useCallback(
    (jobId, employerId) => {
      const job = jobService.getById(jobId);
      if (!job || job.employerId !== employerId) return { ok: false, error: "notFound" };
      if (job.status !== "inProgress") return { ok: false, error: "invalid" };
      jobService.update(jobId, { status: "completed", completedAt: new Date().toISOString() });
      refreshJobs();
      return { ok: true };
    },
    [refreshJobs]
  );

  const resetData = useCallback(() => {
    resetDemoData();
    conversationService.clear();
    reloadAll();
  }, [reloadAll]);

  // جستجو بین همه پروژه‌ها (حتی ردشده)؛ صفحه جزئیات آگهی خودش ردشده‌ها را مخفی می‌کند
  const getJobById = useCallback(
    (id) => allJobs.find((j) => String(j.id) === String(id)) || null,
    [allJobs]
  );

  const getCategoryById = useCallback(
    (id) => categories.find((c) => c.id === id) || null,
    [categories]
  );

  const value = useMemo(
    () => ({
      categories,
      jobs,
      allJobs,
      reviews,
      requests,
      conversations,
      packages,
      getJobById,
      getCategoryById,
      addJob,
      updateJob,
      removeJob,
      sendRequest,
      updateRequest,
      decideRequest,
      completeJob,
      refreshRequests,
      refreshConversations,
      reloadAll,
      resetData,
    }),
    [
      categories,
      jobs,
      allJobs,
      reviews,
      requests,
      conversations,
      packages,
      getJobById,
      getCategoryById,
      addJob,
      updateJob,
      removeJob,
      sendRequest,
      updateRequest,
      decideRequest,
      completeJob,
      refreshRequests,
      refreshConversations,
      reloadAll,
      resetData,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}