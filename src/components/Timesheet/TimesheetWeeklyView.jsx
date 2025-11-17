
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { timesheetAPI } from "../../api/timesheetApi";

const DEBUG_TIMESHEET = true; // Set to false to disable logs

const debugLog = (context, data) => {
  if (!DEBUG_TIMESHEET) return;
  console.log(`🔍 [TIMESHEET DEBUG - ${context}]`, {
    timestamp: new Date().toISOString(),
    ...data,
  });
};

const TimesheetWeeklyView = ({ onSubmitSuccess, overrideUser }) => {
  // const { user } = useAuth();

  const { user: authUser } = useAuth();

  // ✅ Use overrideUser if provided (for admin/HR viewing others), otherwise use authUser
  const user = overrideUser || authUser;
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  //const [weekDates, setWeekDates] = useState([]);
  //const [currentWeekStart, setCurrentWeekStart] = useState("");
  //const [currentWeekEnd, setCurrentWeekEnd] = useState("");
  const [timesheetRequired, setTimesheetRequired] = useState(true);
  const [existingTimesheets, setExistingTimesheets] = useState({});

  // ✅ ADD THESE NEW LINES:
  const [timesheetPolicy, setTimesheetPolicy] = useState(null);
  const [hasPolicyAssigned, setHasPolicyAssigned] = useState(false);

  // Project-wise time entries - each project has its own timesheet
  const [projectTimesheets, setProjectTimesheets] = useState({});

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user?.emp_id) {
      fetchEmployeeProjects();
      //setCurrentWeek();
    }
  }, [user]);

  // ✅ NEW: Fetch employee's timesheet policy
  useEffect(() => {
    if (user?.emp_id) {
      fetchEmployeeTimesheetPolicy();
    }
  }, [user]);

  // useEffect(() => {
  //   if (
  //     user?.emp_id &&
  //     currentWeekStart &&
  //     currentWeekEnd &&
  //     projects.length > 0
  //   ) {
  //     fetchExistingTimesheets();
  //   }
  // }, [user, currentWeekStart, currentWeekEnd, projects]);

  // ✅ NEW: Fetch existing timesheets when projects are loaded
  useEffect(() => {
    if (user?.emp_id && projects.length > 0) {
      fetchExistingTimesheetsForAllProjects();
    }
  }, [user, projects]);

  // ✅ DEBUG: Log current state before rendering
  useEffect(() => {
    debugLog("RENDER_STATE", {
      projectCount: Object.keys(projectTimesheets).length,
      projects: Object.keys(projectTimesheets).map((projectId) => ({
        projectId,
        projectName: projectTimesheets[projectId]?.project_name,
        status: projectTimesheets[projectId]?.status,
        timeOffDetailsCount: Object.keys(
          projectTimesheets[projectId]?.timeOffDetails || {}
        ).length,
        timeOffDetails: projectTimesheets[projectId]?.timeOffDetails,
        timeEntries: projectTimesheets[projectId]?.timeEntries,
      })),
    });
  }, [projectTimesheets]);

  useEffect(() => {
    // Check if timesheet is required for this employee
    const checkTimesheetRequired = async () => {
      if (user?.emp_id) {
        try {
          const response = await fetch(
            `http://localhost:5550/api/Add_Employee/job-details/${user.emp_id}`
          );
          if (response.ok) {
            const jobDetails = await response.json();
            setTimesheetRequired(
              jobDetails.isTimesheet_required === 1 ||
                jobDetails.isTimesheet_required === true
            );
          }
        } catch (error) {
          console.error("Error checking timesheet requirement:", error);
          setTimesheetRequired(true);
        }
      }
    };

    checkTimesheetRequired();
  }, [user]);



  const setWeekFromDateForProject = (projectId, date) => {
    const selectedDate = new Date(date);
    const currentDay = selectedDate.getDay();
    const daysFromMonday = currentDay === 0 ? 6 : currentDay - 1;

    const monday = new Date(selectedDate);
    monday.setDate(selectedDate.getDate() - daysFromMonday);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const mondayStr = monday.toISOString().split("T")[0];
    const sundayStr = sunday.toISOString().split("T")[0];

    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      dates.push(d);
    }

    setProjectTimesheets((prev) => ({
      ...prev,
      [projectId]: {
        ...prev[projectId],
        currentWeekStart: mondayStr,
        currentWeekEnd: sundayStr,
        weekDates: dates,
      },
    }));

    // ✅ FIX: AUTO-FETCH when week changes
    console.log(`📅 Week changed for project ${projectId}, fetching status...`);
    fetchAndAutoFillHours(projectId, mondayStr, sundayStr);
  };

  // ✅ NEW: Shift week for a specific project
  // const shiftWeekForProject = (projectId, days) => {
  //   const projectData = projectTimesheets[projectId];
  //   if (!projectData) return;

  //   const monday = new Date(projectData.currentWeekStart);
  //   monday.setDate(monday.getDate() + days);
  //   setWeekFromDateForProject(projectId, monday);
  // };

  const shiftWeekForProject = (projectId, days) => {
    const projectData = projectTimesheets[projectId];
    if (!projectData) return;

    const monday = new Date(projectData.currentWeekStart);
    monday.setDate(monday.getDate() + days);

    // ✅ FIX: Reset status to draft before changing week
    setProjectTimesheets((prev) => ({
      ...prev,
      [projectId]: {
        ...prev[projectId],
        status: "draft",
        statusMessage: "Loading...",
      },
    }));

    setWeekFromDateForProject(projectId, monday);
  };

  // ✅ NEW: Set current week for a specific project
  const setCurrentWeekForProject = (projectId) => {
    const today = new Date();
    setWeekFromDateForProject(projectId, today);
  };

  const fetchEmployeeProjects = async () => {
    try {
      setLoading(true);
      const response = await timesheetAPI.getEmployeeProjects(user.emp_id);
      const projectsData = response.projects || [];
      setProjects(projectsData);

      // ✅ NEW: Calculate current week dates
      const today = new Date();
      const currentDay = today.getDay();
      const daysFromMonday = currentDay === 0 ? 6 : currentDay - 1;
      const monday = new Date(today);
      monday.setDate(today.getDate() - daysFromMonday);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);

      const initialTimesheets = {};
      projectsData.forEach((project) => {
        // ✅ NEW: Each project gets its own week dates
        const weekDates = [];
        for (let i = 0; i < 7; i++) {
          const date = new Date(monday);
          date.setDate(monday.getDate() + i);
          weekDates.push(date);
        }

        initialTimesheets[project.id] = {
          project_id: project.id,
          project_name: project.project_name,
          approver_id: null,
          approver_name: null,
          // ✅ NEW: Per-project week tracking
          currentWeekStart: monday.toISOString().split("T")[0],
          currentWeekEnd: sunday.toISOString().split("T")[0],
          weekDates: weekDates,
          timeEntries: {
            monday: 0,
            tuesday: 0,
            wednesday: 0,
            thursday: 0,
            friday: 0,
            saturday: 0,
            sunday: 0,
          },
          timeOffDetails: {},
          allocationType: "Non-Billable",
          timesheetId: null,
          status: "draft",
        };
      });

      setProjectTimesheets(initialTimesheets);

      for (const project of projectsData) {
        await fetchProjectApprover(project.id);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ NEW: Fetch employee's timesheet policy
  const fetchEmployeeTimesheetPolicy = async () => {
    try {
      console.log(`🔍 Fetching timesheet policy for ${user.emp_id}`);
      const response = await timesheetAPI.getEmployeeTimesheetPolicy(
        user.emp_id
      );

      console.log("📋 Policy response:", response);

      if (response.hasPolicy) {
        setTimesheetPolicy(response.policy);
        setHasPolicyAssigned(true);
        console.log(`✅ Policy loaded: ${response.policy.policy_name}`, {
          minHours: response.policy.min_hours_per_day,
          maxHours: response.policy.max_hours_per_day,
          perDayEnabled: response.policy.per_day_enabled,
        });
      } else {
        setTimesheetPolicy(null);
        setHasPolicyAssigned(false);
        console.log("⚠️ No timesheet policy assigned to this employee");
      }
    } catch (error) {
      console.error("❌ Error fetching timesheet policy:", error);
      setTimesheetPolicy(null);
      setHasPolicyAssigned(false);
    }
  };

  const fetchProjectApprover = async (projectId) => {
    try {
      const response = await timesheetAPI.getProjectManagers(
        projectId,
        user?.emp_id
      );
      const managers = response.managers || [];

      if (managers.length > 0) {
        setProjectTimesheets((prev) => ({
          ...prev,
          [projectId]: {
            ...prev[projectId],
            approver_id: managers[0].emp_id,
            approver_name: managers[0].manager_name,
          },
        }));
      }
    } catch (error) {
      console.error("Error fetching approver:", error);
    }
  };



  const fetchExistingTimesheetsForAllProjects = async () => {
    debugLog("FETCH_EXISTING_START", {
      projectCount: projects.length,
      projectIds: projects.map((p) => p.id),
    });

    try {
      for (const project of projects) {
        const projectData = projectTimesheets[project.id];
        if (!projectData) {
          debugLog("PROJECT_DATA_MISSING", { projectId: project.id });
          continue;
        }

        debugLog("CHECKING_PROJECT", {
          projectId: project.id,
          projectName: project.project_name,
          weekStart: projectData.currentWeekStart,
          weekEnd: projectData.currentWeekEnd,
        });

        // ✅ STEP 1: Check status
        const statusResponse = await timesheetAPI
          .getTimesheetStatusForWeek(
            user.emp_id,
            project.id,
            projectData.currentWeekStart,
            projectData.currentWeekEnd
          )
          .catch((err) => {
            debugLog("STATUS_CHECK_ERROR", {
              projectId: project.id,
              error: err.message,
            });
            return null;
          });

        debugLog("STATUS_RESPONSE", {
          projectId: project.id,
          statusExists: statusResponse?.exists,
          status: statusResponse?.status,
          timesheetId: statusResponse?.timesheetId,
        });

        if (statusResponse && statusResponse.exists) {
          // ✅ STEP 2: Fetch full timesheet data
          const existingData = await timesheetAPI
            .getTimesheetForWeek(
              user.emp_id,
              projectData.currentWeekStart,
              projectData.currentWeekEnd,
              project.id // ✅ ADD THIS
            )
            .catch((err) => {
              debugLog("FETCH_TIMESHEET_ERROR", {
                projectId: project.id,
                error: err.message,
              });
              return null;
            });

          debugLog("FETCHED_TIMESHEET_DATA", {
            projectId: project.id,
            existingDataFound: !!existingData,
            existingProjectId: existingData?.project_id,
            dataProjectIdMatch:
              existingData &&
              parseInt(existingData.project_id) === parseInt(project.id),
            rawTimeOffDetails: existingData?.time_off_details,
            timeOffDetailsType: typeof existingData?.time_off_details,
          });

          // ✅ Check if timesheet belongs to THIS project
          if (
            existingData &&
            parseInt(existingData.project_id) === parseInt(project.id)
          ) {
            // ✅ CRITICAL: Parse time_off_details
            let timeOffDetails = {};
            if (existingData.time_off_details) {
              try {
                timeOffDetails =
                  typeof existingData.time_off_details === "string"
                    ? JSON.parse(existingData.time_off_details)
                    : existingData.time_off_details;

                debugLog("TIME_OFF_DETAILS_PARSED", {
                  projectId: project.id,
                  projectName: project.project_name,
                  rawValue: existingData.time_off_details,
                  parsedValue: timeOffDetails,
                  keys: Object.keys(timeOffDetails),
                  isEmpty: Object.keys(timeOffDetails).length === 0,
                });
              } catch (parseErr) {
                debugLog("TIME_OFF_PARSE_ERROR", {
                  projectId: project.id,
                  error: parseErr.message,
                  rawValue: existingData.time_off_details,
                });
                timeOffDetails = {};
              }
            } else {
              debugLog("NO_TIME_OFF_DETAILS", {
                projectId: project.id,
                projectName: project.project_name,
              });
            }

            debugLog("UPDATING_PROJECT_STATE", {
              projectId: project.id,
              projectName: project.project_name,
              timesheetId: existingData.id,
              status: statusResponse.status,
              timeOffDetailsCount: Object.keys(timeOffDetails).length,
              timeOffDetails: timeOffDetails,
            });

            setProjectTimesheets((prev) => {
              const updated = {
                ...prev,
                [project.id]: {
                  ...prev[project.id],
                  timesheetId: existingData.id,
                  status: statusResponse.status,
                  statusMessage: statusResponse.message,
                  timeEntries: {
                    monday: parseFloat(existingData.monday_hrs) || 0,
                    tuesday: parseFloat(existingData.tuesday_hrs) || 0,
                    wednesday: parseFloat(existingData.wednesday_hrs) || 0,
                    thursday: parseFloat(existingData.thursday_hrs) || 0,
                    friday: parseFloat(existingData.friday_hrs) || 0,
                    saturday: parseFloat(existingData.saturday_hrs) || 0,
                    sunday: parseFloat(existingData.sunday_hrs) || 0,
                  },
                  timeOffDetails: timeOffDetails, // ✅ CRITICAL
                  allocationType:
                    existingData.allocation_type ||
                    prev[project.id].allocationType,
                  hours_spent_allocated:
                    prev[project.id].hours_spent_allocated || 0, // ✅ PRESERVE THIS
                },
              };

              debugLog("STATE_UPDATED", {
                projectId: project.id,
                projectName: project.project_name,
                newTimeOffDetails: updated[project.id].timeOffDetails,
                newStatus: updated[project.id].status,
              });

              return updated;
            });
          } else {
            debugLog("PROJECT_ID_MISMATCH", {
              projectId: project.id,
              existingProjectId: existingData?.project_id,
              updatingStatusOnly: true,
            });

            setProjectTimesheets((prev) => ({
              ...prev,
              [project.id]: {
                ...prev[project.id],
                status: statusResponse.status,
                statusMessage: statusResponse.message,
              },
            }));
          }
        } else {
          debugLog("NO_EXISTING_TIMESHEET", {
            projectId: project.id,
            projectName: project.project_name,
            callingAutoFill: true,
          });

          await fetchAndAutoFillHours(
            project.id,
            projectData.currentWeekStart,
            projectData.currentWeekEnd
          );
        }
      }

      debugLog("FETCH_EXISTING_COMPLETE", {
        finalState: Object.keys(projectTimesheets).map((id) => ({
          projectId: id,
          status: projectTimesheets[id]?.status,
          timeOffDetailsKeys: Object.keys(
            projectTimesheets[id]?.timeOffDetails || {}
          ),
        })),
      });
    } catch (error) {
      debugLog("FETCH_EXISTING_ERROR", {
        error: error.message,
        stack: error.stack,
      });
      console.error("Error fetching existing timesheets:", error);
    }
  };

  const fetchAndAutoFillHours = async (projectId, weekStart, weekEnd) => {
    try {
      console.log(
        `🔍 Fetching timesheet status for project ${projectId}, week ${weekStart} to ${weekEnd}`
      );

      // ✅ STEP 1: Check timesheet status FIRST
      const statusResponse = await timesheetAPI.getTimesheetStatusForWeek(
        user.emp_id,
        projectId,
        weekStart,
        weekEnd
      );

      console.log(
        `📊 Timesheet status for project ${projectId}:`,
        statusResponse
      );

      // ✅ STEP 2: If timesheet exists (any status), load it completely
      if (statusResponse.exists) {
        const existingData = await timesheetAPI
          .getTimesheetForWeek(user.emp_id, weekStart, weekEnd, projectId)
          .catch(() => null);

        if (
          existingData &&
          parseInt(existingData.project_id) === parseInt(projectId)
        ) {
          console.log(
            `✅ Loading existing timesheet for project ${projectId}:`,
            {
              id: existingData.id,
              status: statusResponse.status,
              message: statusResponse.message,
            }
          );

          // ✅ FIX: Parse time_off_details from DB to reconstruct holiday/leave info
          let timeOffDetails = {};
          if (existingData.time_off_details) {
            try {
              timeOffDetails =
                typeof existingData.time_off_details === "string"
                  ? JSON.parse(existingData.time_off_details)
                  : existingData.time_off_details;
              console.log(
                `✅ Restored time_off_details for project ${projectId}:`,
                timeOffDetails
              );
            } catch (parseErr) {
              console.error("Error parsing time_off_details:", parseErr);
              timeOffDetails = {};
            }
          }

          setProjectTimesheets((prev) => ({
            ...prev,
            [projectId]: {
              ...prev[projectId],
              timesheetId: existingData.id,
              status: statusResponse.status,
              statusMessage: statusResponse.message,
              timeEntries: {
                monday: parseFloat(existingData.monday_hrs) || 0,
                tuesday: parseFloat(existingData.tuesday_hrs) || 0,
                wednesday: parseFloat(existingData.wednesday_hrs) || 0,
                thursday: parseFloat(existingData.thursday_hrs) || 0,
                friday: parseFloat(existingData.friday_hrs) || 0,
                saturday: parseFloat(existingData.saturday_hrs) || 0,
                sunday: parseFloat(existingData.sunday_hrs) || 0,
              },
              // ✅ CRITICAL FIX: Restore timeOffDetails from DB
              timeOffDetails: timeOffDetails,
              allocationType:
                existingData.allocation_type || prev[projectId].allocationType,
            },
          }));
          return;
        } else {
          // ✅ Still update status even if data fetch fails
          console.log(
            `⚠️ Status exists but data not found, setting status to ${statusResponse.status}`
          );
          setProjectTimesheets((prev) => ({
            ...prev,
            [projectId]: {
              ...prev[projectId],
              status: statusResponse.status,
              statusMessage: statusResponse.message,
            },
          }));
          return;
        }
      }

      // ✅ STEP 3: No timesheet exists - auto-fill from allocation
      console.log(
        `📝 No timesheet found for project ${projectId}, auto-filling...`
      );

      const response = await timesheetAPI.getProjectAllocatedHoursWithLeave(
        user.emp_id,
        projectId,
        weekStart,
        weekEnd
      );

      const newTimeEntries = {
        monday: 0,
        tuesday: 0,
        wednesday: 0,
        thursday: 0,
        friday: 0,
        saturday: 0,
        sunday: 0,
      };

      const timeOffDetails = {};

      Object.keys(response.weeklyBreakdown).forEach((dayKey) => {
        const dayData = response.weeklyBreakdown[dayKey];
        newTimeEntries[dayKey] = dayData.hours;

        if (dayData.type === "time_off" && dayData.reason) {
          timeOffDetails[dayKey] = dayData.reason;
        } else if (dayData.type === "outside_range" && dayData.reason) {
          timeOffDetails[dayKey] = dayData.reason;
        }
      });

      setProjectTimesheets((prev) => ({
        ...prev,
        [projectId]: {
          ...prev[projectId],
          timeEntries: newTimeEntries,
          timeOffDetails: timeOffDetails,
          allocationType: response.allocation_type || "Non-Billable",
          dateRangeInfo: response.dateRangeInfo || null,
          status: "draft",
          statusMessage: "Not submitted yet",
          timesheetId: null,
          hours_spent_allocated: response.hours_spent_allocated || 0, // ✅ ADD THIS LINE
        },
      }));
    } catch (error) {
      console.error(
        `❌ Error fetching allocated hours for project ${projectId}:`,
        error
      );
    }
  };



  const handleTimeChange = (projectId, day, value) => {
    const hours = parseFloat(value) || 0;

    // ✅ Get allocated hours for this project
    const allocatedHours = parseFloat(
      projectTimesheets[projectId]?.hours_spent_allocated || 0
    );

    // ✅ PRIORITY 1: Check if exceeds allocated hours (resource constraint)
    if (hours > allocatedHours) {
      setErrors((prev) => ({
        ...prev,
        [`${projectId}_${day}`]: `Hours cannot exceed allocated hours (${allocatedHours} hrs)`,
      }));
      alert(
        `⚠️ Cannot exceed allocated hours (${allocatedHours} hrs) for this project`
      );
      return;
    }

    // ✅ PRIORITY 2: Check timesheet policy constraints (if assigned)
    if (hasPolicyAssigned && timesheetPolicy?.per_day_enabled) {
      const policyMin = timesheetPolicy.min_hours_per_day;
      const policyMax = timesheetPolicy.max_hours_per_day;

      console.log(
        `🔍 Policy validation: ${hours} hrs (min: ${policyMin}, max: ${policyMax})`
      );

      // ✅ Check minimum hours
      if (hours > 0 && hours < policyMin) {
        setErrors((prev) => ({
          ...prev,
          [`${projectId}_${day}`]: `Minimum ${policyMin} hours per day required by policy "${timesheetPolicy.policy_name}"`,
        }));
        alert(
          `⚠️ Policy "${timesheetPolicy.policy_name}" requires minimum ${policyMin} hours per day`
        );
        return;
      }

      // ✅ Check maximum hours
      if (hours > policyMax) {
        setErrors((prev) => ({
          ...prev,
          [`${projectId}_${day}`]: `Maximum ${policyMax} hours per day allowed by policy "${timesheetPolicy.policy_name}"`,
        }));
        alert(
          `⚠️ Policy "${timesheetPolicy.policy_name}" allows maximum ${policyMax} hours per day`
        );
        return;
      }
    }

    // ✅ PRIORITY 3: Check daily limit (8 hours max per day) - only if no policy or policy allows it
    const maxDailyLimit =
      hasPolicyAssigned && timesheetPolicy?.per_day_enabled
        ? Math.min(8, timesheetPolicy.max_hours_per_day)
        : 8;

    if (hours > maxDailyLimit) {
      setErrors((prev) => ({
        ...prev,
        [`${projectId}_${day}`]: `Maximum ${maxDailyLimit} hours per day allowed`,
      }));
      alert(`⚠️ Maximum ${maxDailyLimit} hours per day allowed`);
      return;
    }

    // ✅ Clear error if valid
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[`${projectId}_${day}`];
      return newErrors;
    });

    // ✅ Update state
    setProjectTimesheets((prev) => ({
      ...prev,
      [projectId]: {
        ...prev[projectId],
        timeEntries: {
          ...prev[projectId].timeEntries,
          [day]: hours,
        },
      },
    }));
  };

  const calculateTotalHours = (projectId) => {
    if (!projectTimesheets[projectId]) return 0;
    return Object.values(projectTimesheets[projectId].timeEntries).reduce(
      (sum, hours) => sum + parseFloat(hours || 0),
      0
    );
  };

  const calculateGrandTotal = () => {
    return Object.keys(projectTimesheets).reduce((total, projectId) => {
      return total + calculateTotalHours(projectId);
    }, 0);
  };

  

  const validateAllTimesheets = () => {
    const newErrors = {};
    let hasValidData = false;

    Object.keys(projectTimesheets).forEach((projectId) => {
      const projectData = projectTimesheets[projectId];
      const totalHours = calculateTotalHours(projectId);

      // PER-PROJECT validation
      if (totalHours > 40) {
        newErrors[`${projectId}_total`] =
          "Weekly hours cannot exceed 40 hours for this project";
      }

      // ✅ NEW: Validate against timesheet policy (if assigned)
      if (
        hasPolicyAssigned &&
        timesheetPolicy?.per_period_enabled &&
        totalHours > 0
      ) {
        const policyMinWeek = timesheetPolicy.min_hours_per_period;
        const policyMaxWeek = timesheetPolicy.max_hours_per_period;

        if (totalHours < policyMinWeek) {
          newErrors[
            `${projectId}_total`
          ] = `Weekly hours must be at least ${policyMinWeek} hours (Policy: "${timesheetPolicy.policy_name}")`;
        }

        if (totalHours > policyMaxWeek) {
          newErrors[
            `${projectId}_total`
          ] = `Weekly hours cannot exceed ${policyMaxWeek} hours (Policy: "${timesheetPolicy.policy_name}")`;
        }
      }

      // ✅ Check if week is within project/resource date range
      if (projectData.dateRangeInfo && !projectData.dateRangeInfo.is_valid) {
        newErrors[
          `${projectId}_date_range`
        ] = `Cannot submit timesheet - week is outside project date range (${
          projectData.dateRangeInfo.effective_start || "N/A"
        } to ${projectData.dateRangeInfo.effective_end || "N/A"})`;
      }

      if (totalHours > 0) {
        hasValidData = true;
      }
    });

    if (!hasValidData) {
      newErrors.noHours = "Please enter at least some hours";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitProject = async (projectId) => {
    const projectData = projectTimesheets[projectId];
    if (!projectData) return;

    // Validate this specific project
    const newErrors = {};
    const totalHours = calculateTotalHours(projectId);

    if (totalHours > 40) {
      newErrors[`${projectId}_total`] =
        "Weekly hours cannot exceed 40 hours for this project";
    }

    if (projectData.dateRangeInfo && !projectData.dateRangeInfo.is_valid) {
      newErrors[
        `${projectId}_date_range`
      ] = `Cannot submit timesheet - week is outside project date range`;
    }

    if (totalHours === 0) {
      newErrors[`${projectId}_no_hours`] = "Please enter at least some hours";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...newErrors }));
      return;
    }

    try {
      setLoading(true);

      const { billableHours, nonBillableHours, timeOffHours } =
        calculateCategorizedHours(projectData);

      // ✅ CRITICAL FIX: Determine who is ACTUALLY submitting
      // authUser = original logged-in user (HR/Admin)
      // user = current view (may be overridden employee)
      const actualSubmitter = authUser?.emp_id; // Always use authUser for submitter
      const timesheetOwner = overrideUser?.emp_id || authUser?.emp_id; // Employee whose timesheet it is

      console.log("📝 Submit Timesheet - Who is who:", {
        authUser_empId: authUser?.emp_id,
        authUser_name: authUser?.NAME,
        overrideUser_empId: overrideUser?.emp_id,
        overrideUser_name: overrideUser?.NAME,
        actualSubmitter: actualSubmitter,
        timesheetOwner: timesheetOwner,
        isHRSubmitting: !!overrideUser,
      });

      const timesheetData = {
        emp_id: timesheetOwner, // ✅ Whose timesheet it is
        project_id: projectId,
        week_start_date: projectData.currentWeekStart,
        week_end_date: projectData.currentWeekEnd,
        monday_hrs: projectData.timeEntries.monday,
        tuesday_hrs: projectData.timeEntries.tuesday,
        wednesday_hrs: projectData.timeEntries.wednesday,
        thursday_hrs: projectData.timeEntries.thursday,
        friday_hrs: projectData.timeEntries.friday,
        saturday_hrs: projectData.timeEntries.saturday,
        sunday_hrs: projectData.timeEntries.sunday,
        billable_hrs: billableHours,
        non_billable_hrs: nonBillableHours,
        time_off_hrs: timeOffHours,
        time_off_details: projectData.timeOffDetails,
        reporting_manager_id: projectData.approver_id || null,
        comments: "",
        submitted_by: actualSubmitter, // ✅ FIXED: Who physically clicked submit
      };

      console.log("📤 Timesheet data being saved:", {
        emp_id: timesheetData.emp_id,
        submitted_by: timesheetData.submitted_by,
        project_id: timesheetData.project_id,
      });

      // Save timesheet
      const saveResponse = await timesheetAPI.saveTimesheet(timesheetData);

      // Submit timesheet - PASS actualSubmitter again for safety
      await timesheetAPI.submitTimesheet(saveResponse.id, actualSubmitter);

      const successMessage = overrideUser
        ? `✅ Timesheet for "${timesheetOwner}" submitted successfully by you (${authUser?.NAME})!`
        : `✅ Timesheet for "${projectData.project_name}" submitted successfully!`;

      alert(successMessage);

      // ✅ Fetch updated status after submission
      const updatedStatus = await timesheetAPI.getTimesheetStatusForWeek(
        timesheetOwner,
        projectId,
        projectData.currentWeekStart,
        projectData.currentWeekEnd
      );

      // Update state with correct status
      setProjectTimesheets((prev) => ({
        ...prev,
        [projectId]: {
          ...prev[projectId],
          timesheetId: saveResponse.id,
          status: updatedStatus.status || "pending",
          statusMessage:
            updatedStatus.message ||
            "Timesheet for this week is pending approval.",
        },
      }));

      // Clear errors
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`${projectId}_total`];
        delete newErrors[`${projectId}_date_range`];
        delete newErrors[`${projectId}_no_hours`];
        return newErrors;
      });

      // Trigger refresh
      if (
        window.location.pathname.includes("/timesheet") ||
        window.location.pathname.includes("/profile")
      ) {
        window.dispatchEvent(new CustomEvent("refreshPastDue"));
      }
    } catch (error) {
      console.error("Error submitting timesheet:", error);
      alert(`❌ Error submitting timesheet: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const calculateProjectBillableHours = (projectData) => {
    if (projectData.allocationType !== "Billable") return 0;
    return Object.keys(projectData.timeEntries).reduce((sum, dayKey) => {
      if (!projectData.timeOffDetails[dayKey]) {
        return sum + (parseFloat(projectData.timeEntries[dayKey]) || 0);
      }
      return sum;
    }, 0);
  };

  const calculateProjectNonBillableHours = (projectData) => {
    if (projectData.allocationType !== "Non-Billable") return 0;
    return Object.keys(projectData.timeEntries).reduce((sum, dayKey) => {
      if (!projectData.timeOffDetails[dayKey]) {
        return sum + (parseFloat(projectData.timeEntries[dayKey]) || 0);
      }
      return sum;
    }, 0);
  };

  const calculateProjectTimeOffHours = (projectData) => {
    return Object.keys(projectData.timeEntries).reduce((sum, dayKey) => {
      if (projectData.timeOffDetails[dayKey]) {
        return sum + (parseFloat(projectData.timeEntries[dayKey]) || 0);
      }
      return sum;
    }, 0);
  };

  // Add these grand total calculation functions
  const calculateGrandTotalBillableHours = () => {
    return Object.keys(projectTimesheets).reduce((total, projectId) => {
      return (
        total + calculateProjectBillableHours(projectTimesheets[projectId])
      );
    }, 0);
  };

  const calculateGrandTotalNonBillableHours = () => {
    return Object.keys(projectTimesheets).reduce((total, projectId) => {
      return (
        total + calculateProjectNonBillableHours(projectTimesheets[projectId])
      );
    }, 0);
  };

  const calculateGrandTotalTimeOffHours = () => {
    return Object.keys(projectTimesheets).reduce((total, projectId) => {
      return total + calculateProjectTimeOffHours(projectTimesheets[projectId]);
    }, 0);
  };

  const calculateCategorizedHours = (projectData) => {
    let billableHours = 0;
    let nonBillableHours = 0;
    let timeOffHours = 0;

    Object.keys(projectData.timeEntries).forEach((dayKey) => {
      const hours = parseFloat(projectData.timeEntries[dayKey]) || 0;

      if (projectData.timeOffDetails[dayKey]) {
        timeOffHours += hours;
      } else if (projectData.allocationType === "Billable") {
        billableHours += hours;
      } else {
        nonBillableHours += hours;
      }
    });

    return { billableHours, nonBillableHours, timeOffHours };
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getDayName = (index) => {
    const days = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];
    return days[index];
  };

  const getDayKey = (index) => {
    const dayKeys = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ];
    return dayKeys[index];
  };

  if (!timesheetRequired) {
    return (
      <div className="space-y-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <div className="text-yellow-600 text-lg font-medium mb-2">
            Timesheet Not Required
          </div>
          <p className="text-yellow-700">
            Timesheet submission is not required for your role.
          </p>
        </div>
      </div>
    );
  }

  if (loading && projects.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">
          No projects assigned. Please contact your manager.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ✅ NEW: Policy Info Banner */}
      {hasPolicyAssigned &&
        timesheetPolicy &&
        timesheetPolicy.per_day_enabled && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-blue-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Timesheet Policy: {timesheetPolicy.policy_name}
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>
                    📊 <strong>Daily Hours Range:</strong>{" "}
                    {timesheetPolicy.min_hours_per_day} -{" "}
                    {timesheetPolicy.max_hours_per_day} hours
                  </p>
                  {timesheetPolicy.per_period_enabled && (
                    <p className="mt-1">
                      📅 <strong>Weekly Hours Range:</strong>{" "}
                      {timesheetPolicy.min_hours_per_period} -{" "}
                      {timesheetPolicy.max_hours_per_period} hours
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      {/* ✅ REMOVED: Global week navigation - now per-project */}

      {/* Multiple Project Timesheets */}
      {Object.keys(projectTimesheets).map((projectId) => {
        const projectData = projectTimesheets[projectId];
        const totalHours = calculateTotalHours(projectId);

        return (
          <div
            key={projectId}
            className="bg-white border border-gray-200 rounded-lg overflow-hidden"
          >
            {/* ✅ NEW: Per-Project Header with Week Navigation */}
            <div className="bg-gray-50 px-6 py-4 border-b">
              <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-3">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">
                    {projectData.project_name}
                  </h4>
                  {projectData.approver_name && (
                    <p className="text-sm text-gray-600">
                      Approver: {projectData.approver_name}
                    </p>
                  )}
                  <p className="text-sm text-gray-500 mt-1">
                    Week: {projectData.currentWeekStart} -{" "}
                    {projectData.currentWeekEnd}
                  </p>
                </div>

                {/* ✅ NEW: Individual Week Navigation */}
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => shiftWeekForProject(projectId, -7)}
                      className="px-3 py-1 border border-gray-300 text-sm rounded hover:bg-gray-100"
                    >
                      ← Previous
                    </button>

                    <input
                      type="date"
                      value={projectData.currentWeekStart}
                      onChange={(e) =>
                        setWeekFromDateForProject(
                          projectId,
                          new Date(e.target.value)
                        )
                      }
                      className="px-2 py-1 border border-gray-300 rounded text-sm"
                    />

                    <button
                      type="button"
                      onClick={() => shiftWeekForProject(projectId, 7)}
                      className="px-3 py-1 border border-gray-300 text-sm rounded hover:bg-gray-100"
                    >
                      Next →
                    </button>

                    <button
                      type="button"
                      onClick={() => setCurrentWeekForProject(projectId)}
                      className="px-3 py-1 border border-gray-300 text-sm rounded bg-white hover:bg-gray-50"
                    >
                      📅 Current
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      {totalHours.toFixed(1)} hrs
                    </p>
                    <p className="text-xs text-gray-500">
                      This Project This Week
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Time Entry Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Project Task
                    </th>
                    {projectData.weekDates &&
                      projectData.weekDates.map((date, index) => (
                        <th
                          key={index}
                          className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          <div>
                            <div className="font-semibold">
                              {formatDate(date)}
                            </div>
                            <div className="text-gray-400 text-xs">
                              {getDayName(index).substring(0, 3).toUpperCase()}
                            </div>
                          </div>
                        </th>
                      ))}
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-400 rounded-full mr-3"></div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {projectData.project_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            Project Work
                          </div>
                        </div>
                      </div>
                    </td>
                    

                    {projectData.weekDates &&
                      projectData.weekDates.map((date, index) => {
                        const dayKey = getDayKey(index);
                        const currentHours = projectData.timeEntries[dayKey];
                        const allocatedHours = parseFloat(
                          projectTimesheets[projectId]?.hours_spent_allocated ||
                            0
                        );

                        // ✅ Check if day is read-only
                        const isWeekend = index === 5 || index === 6;
                        const isTimeOff = !!projectData.timeOffDetails[dayKey];
                        const isReadOnly = isWeekend || isTimeOff;

                        return (
                          <td key={index} className="px-4 py-4 text-center">
                            <div className="flex flex-col items-center gap-1">
                              <div className="flex items-center gap-1">
                                {/* ✅ DOWN ARROW BUTTON */}
                                {/* <button
                                  type="button"
                                  onClick={() => {
                                    const newValue = Math.max(
                                      0,
                                      parseFloat(currentHours || 0) - 0.5
                                    );
                                    handleTimeChange(
                                      projectId,
                                      dayKey,
                                      newValue.toString()
                                    );
                                  }}
                                  disabled={isReadOnly || currentHours <= 0}
                                  className={`w-6 h-6 flex items-center justify-center rounded border ${
                                    isReadOnly || currentHours <= 0
                                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                      : "bg-white border-gray-300 hover:bg-gray-50 text-gray-700"
                                  }`}
                                  title="Decrease by 0.5"
                                >
                                  ▼
                                </button> */}

                                {/* ✅ HOURS INPUT */}
                                <input
                                  type="number"
                                  min="0"
                                  max={allocatedHours}
                                  step="0.5"
                                  value={currentHours}
                                  onChange={(e) =>
                                    handleTimeChange(
                                      projectId,
                                      dayKey,
                                      e.target.value
                                    )
                                  }
                                  disabled={isReadOnly}
                                  className={`w-16 px-2 py-1 text-center border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    isReadOnly
                                      ? "bg-gray-100 cursor-not-allowed text-gray-500"
                                      : "border-gray-300"
                                  } ${
                                    errors[`${projectId}_${dayKey}`]
                                      ? "border-red-500 bg-red-50"
                                      : ""
                                  }`}
                                  placeholder="0"
                                />

                                
                              </div>

                              {/* ✅ TIME-OFF LABEL */}
                              {projectData.timeOffDetails[dayKey] && (
                                <div className="text-xs text-blue-600 mt-1 text-center">
                                  {projectData.timeOffDetails[dayKey]}
                                </div>
                              )}

                              {/* ✅ ERROR MESSAGE */}
                              {errors[`${projectId}_${dayKey}`] && (
                                <div className="text-xs text-red-600 mt-1 text-center font-medium">
                                  Max {allocatedHours}hrs
                                </div>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    <td className="px-4 py-4 text-center">
                      <div className="text-lg font-semibold text-gray-900">
                        {totalHours.toFixed(1)}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Hours Breakdown */}
              {totalHours > 0 && (
                <div className="bg-gray-50 px-6 py-4 border-t">
                  <h5 className="text-sm font-medium text-gray-900 mb-3">
                    Hours Breakdown - {projectData.project_name}
                  </h5>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-lg font-semibold text-green-600">
                        {calculateProjectBillableHours(projectData).toFixed(1)}
                      </div>
                      <div className="text-xs text-gray-500">Billable</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-blue-600">
                        {calculateProjectNonBillableHours(projectData).toFixed(
                          1
                        )}
                      </div>
                      <div className="text-xs text-gray-500">Non-Billable</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-orange-600">
                        {calculateProjectTimeOffHours(projectData).toFixed(1)}
                      </div>
                      <div className="text-xs text-gray-500">Time-off</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Project-specific errors */}
            {errors[`${projectId}_total`] && (
              <div className="px-6 py-2 bg-red-50 border-t">
                <p className="text-sm text-red-600">
                  {errors[`${projectId}_total`]}
                </p>
              </div>
            )}

            {errors[`${projectId}_date_range`] && (
              <div className="px-6 py-2 bg-yellow-50 border-t">
                <p className="text-sm text-yellow-800 flex items-center">
                  <span className="mr-2">⚠️</span>
                  {errors[`${projectId}_date_range`]}
                </p>
              </div>
            )}

            {errors[`${projectId}_no_hours`] && (
              <div className="px-6 py-2 bg-red-50 border-t">
                <p className="text-sm text-red-600">
                  {errors[`${projectId}_no_hours`]}
                </p>
              </div>
            )}

            {/* ✅ NEW: Individual Submit Button */}
            {/* ✅ REPLACE THIS ENTIRE SECTION - Individual Submit Button with Status */}
            <div className="px-6 py-4 bg-gray-50 border-t">
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  {/* ✅ Status Display */}
                  {projectData.status === "pending" && (
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                        ⏳ Pending Approval
                      </span>
                      <span className="text-sm text-gray-600">
                        {projectData.statusMessage ||
                          "Timesheet for this week is pending approval."}
                      </span>
                    </div>
                  )}

                  {projectData.status === "approved" && (
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        ✅ Approved
                      </span>
                      <span className="text-sm text-gray-600">
                        {projectData.statusMessage ||
                          "Timesheet for this week is approved. No further action required."}
                      </span>
                    </div>
                  )}

                  {projectData.status === "rejected" && (
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                        ❌ Rejected
                      </span>
                      <span className="text-sm text-gray-600">
                        {projectData.statusMessage ||
                          "Timesheet for this week is rejected. Please resubmit."}
                      </span>
                    </div>
                  )}

                  {(!projectData.status || projectData.status === "draft") && (
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                        📝 Not Submitted
                      </span>
                      <span className="text-sm text-gray-600">
                        {projectData.statusMessage || "Not submitted yet"}
                      </span>
                    </div>
                  )}
                </div>

                {/* ✅ Conditional Button Display */}
                <div>
                  {/* Show Submit button: if NOT submitted OR status is draft */}
                  {(!projectData.status || projectData.status === "draft") && (
                    <button
                      type="button"
                      onClick={() => handleSubmitProject(projectId)}
                      disabled={loading || totalHours === 0}
                      className="inline-flex items-center px-6 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Submitting...
                        </>
                      ) : (
                        <>📨 Submit Timesheet</>
                      )}
                    </button>
                  )}

                  {/* Show Resubmit button: if status is rejected */}
                  {projectData.status === "rejected" && (
                    <button
                      type="button"
                      onClick={() => handleSubmitProject(projectId)}
                      disabled={loading || totalHours === 0}
                      className="inline-flex items-center px-6 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Resubmitting...
                        </>
                      ) : (
                        <>🔁 Resubmit Timesheet</>
                      )}
                    </button>
                  )}

                  {/* Hide button: if status is pending or approved */}
                  {(projectData.status === "pending" ||
                    projectData.status === "approved") && (
                    <div className="text-sm text-gray-500 italic">
                      No action required
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* ✅ REMOVED: Grand Total Submit Button - now per-project */}

      {/* Overall Summary (Optional - for info only) */}
      {calculateGrandTotal() > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4">
            Overall Summary (All Projects - All Weeks)
          </h4>
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-semibold text-green-600">
                {calculateGrandTotalBillableHours().toFixed(1)}
              </div>
              <div className="text-sm text-gray-500">Total Billable</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-blue-600">
                {calculateGrandTotalNonBillableHours().toFixed(1)}
              </div>
              <div className="text-sm text-gray-500">Total Non-Billable</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-orange-600">
                {calculateGrandTotalTimeOffHours().toFixed(1)}
              </div>
              <div className="text-sm text-gray-500">Total Time-off</div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <h5 className="text-sm font-medium text-gray-700 mb-2">
              Project-wise Summary:
            </h5>
            <div className="space-y-1 text-sm">
              {Object.keys(projectTimesheets).map((projectId) => {
                const projectData = projectTimesheets[projectId];
                const totalHours = calculateTotalHours(projectId);
                if (totalHours === 0) return null;

                return (
                  <div
                    key={projectId}
                    className="flex justify-between items-center"
                  >
                    <span className="text-gray-600">
                      {projectData.project_name} ({projectData.currentWeekStart}
                      ):
                    </span>
                    <div className="flex space-x-4 text-xs">
                      <span className="text-green-600">
                        {calculateProjectBillableHours(projectData).toFixed(1)}{" "}
                        billable
                      </span>
                      <span className="text-blue-600">
                        {calculateProjectNonBillableHours(projectData).toFixed(
                          1
                        )}{" "}
                        non-billable
                      </span>
                      <span className="text-orange-600">
                        {calculateProjectTimeOffHours(projectData).toFixed(1)}{" "}
                        time-off
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Info note */}
      <div className="text-xs text-gray-500 pt-4 border-t">
        <div className="flex items-center justify-between">
          <span>
            ℹ️ Each project can be submitted independently with its own week
            selection
          </span>
          <span>Active projects: {Object.keys(projectTimesheets).length}</span>
        </div>
      </div>
    </div>
  );
};

export default TimesheetWeeklyView;
