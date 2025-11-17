

// ==================================================
import React, { useEffect, useMemo, useRef, useState } from "react";
import Select from "react-select";
import axios from "axios";
import TimesheetSettings from "./TimesheetSettings";
import TeamModal, { TeamTable } from "./TeamModal";
import ProjectTasks from "./TaskManagement";


const API_URL = "http://localhost:5550/api";

/** Why: backend may send 0/1, "0"/"1", "true"/"false"; UI needs stable booleans. */
const toBool = (v) => {
  if (v === true || v === 1) return true;
  if (v === false || v === 0 || v == null) return false;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    if (s === "1" || s === "true" || s === "yes" || s === "y") return true;
    if (s === "0" || s === "false" || s === "no" || s === "n") return false;
  }
  return Boolean(v);
};

const initialProjectForm = {
  name: "",
  clientId: "",
  clientName: "",
  startDate: "",
  endDate: "",
  status: "",
  projectManagers: [],
  description: "",
  businessHours: "",
  workingDays: [],
  resources: [],
};

const initialResourceSubForm = {
  empId: "",
  resourceName: "",
  departmentType: "",
  departmentParentId: "", // Add this line
  departmentParentName: "", // ✅ ADD THIS LINE
  department: "",
  startDate: "",
  endDate: "",
  allocation: "",
  allocationType: "Billable",
  billingRate: "",
  hours: "",
  isTeamHead: false,
  departmentHead: "",
  billingRole: "",
};

export default function Projects({ statusColors = {} }) {
  // data
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [availableResources, setAvailableResources] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [departmentHeads, setDepartmentHeads] = useState([]);

  // ui/form
  const [loading, setLoading] = useState(true);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectForm, setProjectForm] = useState(initialProjectForm);
  const [resourceSubForm, setResourceSubForm] = useState(
    initialResourceSubForm
  );
  const [editingResourceIndex, setEditingResourceIndex] = useState(null);
  const [editingProjectIndex, setEditingProjectIndex] = useState(-1);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [selectedHeadName, setSelectedHeadName] = useState("");

  // view/edit modal (full-screen)
  const [viewingProject, setViewingProject] = useState(null);
  const [isModalEditing, setIsModalEditing] = useState(false);
  const [modalFormData, setModalFormData] = useState({});
  const [modalResources, setModalResources] = useState([]);
  const [loadingModalResources, setLoadingModalResources] = useState(false);
  const [resourceToAdd, setResourceToAdd] = useState("");

  // full-screen modal tabs
  const [activeModalTab, setActiveModalTab] = useState("overview");
  const [teamRows, setTeamRows] = useState([]);
  const [loadingTeamRows, setLoadingTeamRows] = useState(false);

  // Team edit focus inside full-screen editor
  const [editFocusEmpId, setEditFocusEmpId] = useState(null);
  const resourceCardRefs = useRef(new Map());
  const projectFormRef = useRef(null);

  // Extracted Team allocation small modal
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [teamModalProject, setTeamModalProject] = useState(null);
  const [teamModalTeam, setTeamModalTeam] = useState([]);

  const managerOptions = useMemo(
    () => availableResources.map((res) => ({ value: res.id, label: res.name })),
    [availableResources]
  );

  const [parentDepartments, setParentDepartments] = useState([]);

  // Group current form resources by DeptType/Sub-Department (preview)
  const groupedResources = useMemo(() => {
    const m = new Map();
    (projectForm.resources || []).forEach((r, idx) => {
      const key = `${r.departmentType || "—"}|${r.department || "—"}`;
      if (!m.has(key)) {
        m.set(key, {
          key,
          deptType: r.departmentType || "—",
          department: r.department || "—",
          items: [],
        });
      }
      m.get(key).items.push({ ...r, __idx: idx });
    });
    return Array.from(m.values());
  }, [projectForm.resources]);

  // ---------- effects ----------
  // useEffect(() => {
  //   fetchProjects();
  //   fetchAvailableResources();
  //   fetchClients();
  //   fetchDepartments();
  //   fetchDepartmentHeads();
  // }, []);

  useEffect(() => {
    fetchClients(); // Fetch clients first
  }, []);

  useEffect(() => {
    if (clients.length > 0) {
      fetchProjects(); // Then fetch projects when clients are ready
    }
  }, [clients]); // ✅ Re-fetch projects when clients update

  useEffect(() => {
    fetchAvailableResources();
    fetchDepartments();
    fetchDepartmentHeads();
  }, []);

  useEffect(() => {
    if (viewingProject?.id) {
      (async () => {
        setLoadingModalResources(true);
        try {
          const res = await axios.get(
            `${API_URL}/projects/${viewingProject.id}/members`
          );
          const raw = Array.isArray(res.data) ? res.data : [];
          setModalResources(raw.map(mapResourceFromApi));
        } catch (err) {
          console.error("Error fetching resources for modal:", err);
          setModalResources([]);
        } finally {
          setLoadingModalResources(false);
        }
      })();
    }
  }, [viewingProject]);

  useEffect(() => {
    if (showProjectForm && projectFormRef.current) {
      projectFormRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [showProjectForm]);

  useEffect(() => {
    if (activeModalTab !== "team" || !viewingProject?.id) return;
    (async () => {
      try {
        setLoadingTeamRows(true);
        const rows = await fetchProjectResources(viewingProject.id);
        setTeamRows(rows);
      } catch (e) {
        console.error("Failed to load team rows:", e);
        setTeamRows([]);
      } finally {
        setLoadingTeamRows(false);
      }
    })();
  }, [activeModalTab, viewingProject]);

  useEffect(() => {
    if (viewingProject) setActiveModalTab("overview");
  }, [viewingProject]);

  useEffect(() => {
    if (!isModalEditing || !editFocusEmpId) return;
    const el = resourceCardRefs.current.get(editFocusEmpId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-indigo-400");
      setTimeout(() => el.classList.remove("ring-2", "ring-indigo-400"), 1200);
    }
  }, [isModalEditing, editFocusEmpId]);

  // ---------- fetchers ----------
  // const fetchProjects = async () => {
  //   setLoading(true);
  //   try {
  //     const res = await axios.get(`${API_URL}/projects`);
  //     const data = Array.isArray(res.data) ? res.data : [];
  //     const formatted = data.map((p) => {
  //       let resources = [];
  //       if (typeof p.resources === "string") {
  //         try {
  //           resources = JSON.parse(p.resources);
  //         } catch {
  //           resources = [];
  //         }
  //       } else {
  //         resources = Array.isArray(p.resources) ? p.resources : [];
  //       }
  //       resources = resources.map(mapResourceFromApi);
  //       return {
  //         ...p,
  //         startDate: p.startDate
  //           ? new Date(p.startDate).toISOString().split("T")[0]
  //           : "",
  //         endDate: p.endDate
  //           ? new Date(p.endDate).toISOString().split("T")[0]
  //           : "",
  //         projectManagers: Array.isArray(p.projectManagers)
  //           ? p.projectManagers
  //           : (p.projectManagers || "")
  //               .toString()
  //               .split(",")
  //               .map((m) => m.trim())
  //               .filter(Boolean),
  //         resources,
  //       };
  //     });
  //     setProjects(formatted);
  //   } catch (err) {
  //     console.error("Error fetching projects:", err);
  //     setProjects([]);
  //   }
  //   setLoading(false);
  // };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/projects`);
      const data = Array.isArray(res.data) ? res.data : [];

      const formatted = data.map((p) => {
        // ✅ FIX: Resolve client name from clientId
        const clientMatch = clients.find(
          (c) => String(c.id) === String(p.clientId)
        );
        const resolvedClientName = clientMatch
          ? clientMatch.name
          : p.clientName || "—";

        let resources = [];
        if (typeof p.resources === "string") {
          try {
            resources = JSON.parse(p.resources);
          } catch {
            resources = [];
          }
        } else {
          resources = Array.isArray(p.resources) ? p.resources : [];
        }
        resources = resources.map(mapResourceFromApi);

        return {
          ...p,
          clientName: resolvedClientName, // ✅ Use resolved name
          startDate: p.startDate
            ? new Date(p.startDate).toISOString().split("T")[0]
            : "",
          endDate: p.endDate
            ? new Date(p.endDate).toISOString().split("T")[0]
            : "",
          projectManagers: Array.isArray(p.projectManagers)
            ? p.projectManagers
            : (p.projectManagers || "")
                .toString()
                .split(",")
                .map((m) => m.trim())
                .filter(Boolean),
          resources,
        };
      });
      setProjects(formatted);
    } catch (err) {
      console.error("Error fetching projects:", err);
      setProjects([]);
    }
    setLoading(false);
  };

  // const fetchClients = async () => {
  //   try {
  //     const res = await axios.get(`${API_URL}/clients`);
  //     setClients(Array.isArray(res.data) ? res.data : []);
  //   } catch (err) {
  //     console.error("Error fetching clients:", err);
  //     setClients([]);
  //   }
  // };

  const fetchClients = async () => {
    try {
      const res = await axios.get(`${API_URL}/clients`);
      const clientsData = Array.isArray(res.data) ? res.data : [];

      // Fetch project counts for each client
      const clientsWithCounts = await Promise.all(
        clientsData.map(async (client) => {
          try {
            const projectRes = await axios.get(`${API_URL}/projects`);
            const projectCount = projectRes.data.filter(
              (p) =>
                String(p.clientId) === String(client.id) ||
                p.clientName === client.name
            ).length;
            return { ...client, projectCount };
          } catch {
            return { ...client, projectCount: 0 };
          }
        })
      );

      setClients(clientsWithCounts);
    } catch (err) {
      console.error("Error fetching clients:", err);
      setClients([]);
    }
  };

  const fetchAvailableResources = async () => {
    try {
      const res = await axios.get(`${API_URL}/employees`);
      setAvailableResources(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching employees:", err);
      setAvailableResources([]);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await axios.get(`${API_URL}/departments`);
      const data = Array.isArray(res.data) ? res.data : [];

      // Separate parent departments and all departments
      const parentDepts = [];
      const allDepts = [];

      data.forEach((dept) => {
        const deptObj = {
          id: dept.id,
          department_name: dept.name || dept.department_name || dept.Department,
          department_type: dept.department_type || dept.type || "NON SAP",
          parent_id: dept.parent_id || null,
        };

        allDepts.push(deptObj);

        // Only parent departments (parent_id is null)
        if (dept.parent_id === null || dept.parent_id === undefined) {
          parentDepts.push(deptObj);
        }

        // Also process sub-departments if nested
        if (Array.isArray(dept.subDepartments)) {
          dept.subDepartments.forEach((sub) => {
            allDepts.push({
              id: sub.id,
              department_name:
                sub.name || sub.department_name || sub.Department,
              // CRITICAL: Sub-departments inherit parent's type
              department_type: dept.department_type || dept.type || "NON SAP",
              parent_id: dept.id,
            });
          });
        }
      });

      setDepartments(allDepts);
      setParentDepartments(parentDepts); // Store parent departments separately
    } catch (err) {
      console.error("Error fetching departments:", err);
      setDepartments([]);
      setParentDepartments([]);
    }
  };

  // const fetchDepartmentHeads = async () => {
  //   try {
  //     const res = await axios.get(`${API_URL}/resources/departments/heads`);
  //     setDepartmentHeads(Array.isArray(res.data) ? res.data : []);
  //   } catch (err) {
  //     console.error("Error fetching department heads:", err);
  //     setDepartmentHeads([]);
  //   }
  // };

  // normalized mapper

  const fetchDepartmentHeads = async () => {
    try {
      // For now, we can get heads from the resources table
      // Or you can create a dedicated endpoint
      const res = await axios.get(`${API_URL}/resources`);
      const data = Array.isArray(res.data) ? res.data : [];

      // Filter unique department heads
      const heads = data
        .filter((r) => r.is_team_head || r.department_head)
        .map((r) => ({
          id: r.emp_id,
          name: r.department_head || r.resourceName,
          department: r.department,
        }));

      // Remove duplicates
      const uniqueHeads = Array.from(
        new Map(heads.map((h) => [h.name, h])).values()
      );

      setDepartmentHeads(uniqueHeads);
    } catch (err) {
      console.error("Error fetching department heads:", err);
      setDepartmentHeads([]);
    }
  };

  // const mapResourceFromApi = (x) => ({
  //   empId: x.emp_id ?? x.empId ?? x.id ?? "",
  //   resourceName: x.resourceName ?? x.name ?? "",
  //   departmentType: x.department_type ?? x.departmentType ?? "",
  //   department: x.department ?? "",
  //   startDate:
  //     x.start_date ?? x.startDate ?? ""
  //       ? String(x.start_date ?? x.startDate).slice(0, 10)
  //       : "",
  //   endDate:
  //     x.end_date ?? x.endDate ?? ""
  //       ? String(x.end_date ?? x.endDate).slice(0, 10)
  //       : "",
  //   allocation: x.allocation ?? "",
  //   allocationType: x.allocation_type ?? x.allocationType ?? "Billable",
  //   billingRate: x.billing_rate ?? x.billingRate ?? "",
  //   hours: x.hours_spent_allocated ?? x.hours ?? "",
  //   isTeamHead: toBool(
  //     x.is_team_head ??
  //       x.isTeamHead ??
  //       x.team_head ??
  //       x.teamHead ??
  //       x.head ??
  //       x.is_head ??
  //       false
  //   ),
  //   departmentHead: x.department_head ?? x.departmentHead ?? "",
  //   billingRole: x.billing_role ?? x.billingRole ?? x.role ?? "",
  // });

  // const fetchProjectResources = async (projectId) => {
  //   try {
  //     const res = await axios.get(`${API_URL}/projects/${projectId}/resources`);
  //     const arr = Array.isArray(res.data) ? res.data : [];
  //     return arr.map(mapResourceFromApi);
  //   } catch (err) {

  const mapResourceFromApi = (x) => ({
    empId: x.emp_id ?? x.empId ?? x.id ?? "",
    resourceName: x.resourceName ?? x.name ?? "",
    departmentType: x.department_type ?? x.departmentType ?? "",
    departmentParentId: x.department_parent_id ?? x.departmentParentId ?? "",
    departmentParentName:
      x.department_parent_name ?? x.departmentParentName ?? "",
    department: x.department ?? "",
    startDate:
      x.start_date ?? x.startDate ?? ""
        ? String(x.start_date ?? x.startDate).slice(0, 10)
        : "",
    endDate:
      x.end_date ?? x.endDate ?? ""
        ? String(x.end_date ?? x.endDate).slice(0, 10)
        : "",
    allocation: x.allocation ?? "",
    allocationType: x.allocation_type ?? x.allocationType ?? "Billable",
    billingRate: x.billing_rate ?? x.billingRate ?? "",
    hours: x.hours_spent_allocated ?? x.hours ?? "",
    isTeamHead: toBool(
      x.is_team_head ??
        x.isTeamHead ??
        x.team_head ??
        x.teamHead ??
        x.head ??
        x.is_head ??
        false
    ),
    departmentHead: x.department_head ?? x.departmentHead ?? "",
    billingRole: x.billing_role ?? x.billingRole ?? x.role ?? "",
  });

  const fetchProjectResources = async (projectId) => {
    try {
      const res = await axios.get(`${API_URL}/projects/${projectId}/resources`);
      const arr = Array.isArray(res.data) ? res.data : [];
      const mapped = arr.map(mapResourceFromApi);

      console.log("🔍 fetchProjectResources for project", projectId, ":", {
        raw: arr,
        mapped: mapped,
      });

      return mapped;
    } catch (err) {
      try {
        const membersRes = await axios.get(
          `${API_URL}/projects/${projectId}/members`
        );
        const arr = Array.isArray(membersRes.data) ? membersRes.data : [];
        return arr.map((m) =>
          mapResourceFromApi({
            id: m.id,
            name: m.name,
            department_type: m.department_type,
            department: m.department,
            allocation: m.allocation,
            allocation_type: m.allocation_type,
            billing_rate: m.billing_rate,
            hours_spent_allocated: m.hours_spent_allocated ?? m.hours,
            start_date: m.start_date,
            end_date: m.end_date,
            is_team_head: m.is_team_head,
            department_head: m.department_head ?? "",
            billing_role: m.role ?? m.billing_role,
          })
        );
      } catch (memberErr) {
        console.error("Error fetching project members:", memberErr);
        return [];
      }
    }
  };

  // ---------- helpers ----------
  const deptIdByName = (name) =>
    (departments.find((d) => d.department_name === name) || {}).id || "";

  const deptNameById = (id) =>
    (departments.find((d) => String(d.id) === String(id)) || {})
      .department_name || "";

  // const classifyDept = (d) => {
  //   const t = String(d?.department_type || d?.type || "")
  //     .trim()
  //     .toUpperCase();
  //   if (t === "SAP" || t === "NON SAP") return t;

  //   const n = String(d?.department_name || d?.name || "").toLowerCase();
  //   // consider anything starting with "sap" as SAP; else NON SAP
  //   return n.startsWith("sap") ? "SAP" : "NON SAP";
  // };

  // Filtered list for the small "Resource Details" subform

  //   const classifyDept = (d) => {
  //   // Use the department_type field directly from database
  //   const t = String(d?.department_type || d?.type || "")
  //     .trim()
  //     .toUpperCase();

  //   // Return exact match or default to NON SAP
  //   if (t === "SAP") return "SAP";
  //   if (t === "NON SAP") return "NON SAP";

  //   // Fallback: check name
  //   const n = String(d?.department_name || d?.name || "").toLowerCase();
  //   return n.startsWith("sap") ? "SAP" : "NON SAP";
  // };

  const classifyDept = (d) => {
    // Use the department_type field directly from database
    const t = String(d?.department_type || d?.type || "")
      .trim()
      .toUpperCase();

    // Return exact match
    if (t === "SAP") return "SAP";
    if (t === "NON SAP") return "NON SAP";

    // Default fallback
    return "NON SAP";
  };

  // const subDeptOptions = useMemo(() => {
  //   const t = String(resourceSubForm.departmentType || "").toUpperCase();
  //   return t ? departments.filter((d) => classifyDept(d) === t) : departments;
  // }, [departments, resourceSubForm.departmentType]);

  // const subDeptOptions = useMemo(() => {
  //   const t = String(resourceSubForm.departmentType || "").toUpperCase();
  //   if (!t) return []; // Don't show any departments until type is selected

  //   return departments.filter((d) => {
  //     const deptType = classifyDept(d);
  //     return deptType === t;
  //   });
  // }, [departments, resourceSubForm.departmentType]);

  // const subDeptOptions = useMemo(() => {
  //   const selectedType = String(
  //     resourceSubForm.departmentType || ""
  //   ).toUpperCase();
  //   if (!selectedType) return [];

  //   // Get the selected parent department
  //   const selectedParentId = selectedDepartmentId;

  //   return departments.filter((d) => {
  //     const deptType = classifyDept(d);
  //     const matchesType = deptType === selectedType;
  //     const isSubDept = d.parent_id !== null && d.parent_id !== undefined;

  //     return matchesType && isSubDept;
  //   });
  // }, [departments, resourceSubForm.departmentType]);

  // const subDeptOptions = useMemo(() => {
  //   const selectedType = String(
  //     resourceSubForm.departmentType || ""
  //   ).toUpperCase();
  //   if (!selectedType) return [];

  //   // Find the selected parent department by type
  //   const selectedParent = parentDepartments.find(
  //     (d) => d.department_type === selectedType
  //   );

  //   if (!selectedParent) return [];

  //   // Filter sub-departments that belong to this parent
  //   return departments.filter((d) => {
  //     const isSubDept = d.parent_id !== null && d.parent_id !== undefined;
  //     const belongsToParent = d.parent_id === selectedParent.id;

  //     return isSubDept && belongsToParent;
  //   });
  // }, [departments, parentDepartments, resourceSubForm.departmentType]);

  const subDeptOptions = useMemo(() => {
    const parentId = resourceSubForm.departmentParentId;
    if (!parentId) return [];

    // Filter sub-departments that belong to this parent
    return departments.filter((d) => {
      const isSubDept = d.parent_id !== null && d.parent_id !== undefined;
      const belongsToParent = String(d.parent_id) === String(parentId);

      return isSubDept && belongsToParent;
    });
  }, [departments, resourceSubForm.departmentParentId]);

  // Helper for the full-screen modal rows
  // const deptOptionsByType = (type) => {
  //   const t = String(type || "").toUpperCase();
  //   return t ? departments.filter((d) => classifyDept(d) === t) : departments;
  // };

  const groupKey = (r) => `${r.departmentType || ""}|${r.department || ""}`;

  // const validateHeads = (resources = []) => {
  //   const groups = new Map();
  //   for (const r of resources) {
  //     const key = groupKey(r);
  //     if (!groups.has(key))
  //       groups.set(key, {
  //         size: 0,
  //         heads: 0,
  //         label: `${r.departmentType || "—"} • ${r.department || "—"}`,
  //       });
  //     const g = groups.get(key);
  //     g.size += 1;
  //     if (toBool(r.isTeamHead)) g.heads += 1;
  //   }
  //   const missing = [];
  //   const multiple = [];
  //   groups.forEach((g) => {
  //     if (g.size > 0 && g.heads === 0) missing.push(g.label);
  //     if (g.heads > 1) multiple.push(g.label);
  //   });
  //   if (missing.length || multiple.length) {
  //     const msgParts = [];
  //     if (missing.length)
  //       msgParts.push(`No Team Head in: ${missing.join(", ")}`);
  //     if (multiple.length)
  //       msgParts.push(`Multiple Heads in: ${multiple.join(", ")}`);
  //     return { valid: false, error: msgParts.join(" | ") };
  //   }
  //   return { valid: true, error: "" };
  // };

  // Only prevent *multiple* heads in the same (departmentType, department) group.
  // Missing head is allowed.
  const validateHeads = (resources = []) => {
    const groups = new Map();

    const groupKey = (r) => `${r.departmentType || ""}|${r.department || ""}`;

    for (const r of resources) {
      const key = groupKey(r);
      if (!groups.has(key)) {
        groups.set(key, {
          heads: 0,
          label: `${r.departmentType || "—"} • ${r.department || "—"}`,
        });
      }
      const g = groups.get(key);
      if (toBool(r.isTeamHead)) g.heads += 1;
    }

    const multiple = [];
    groups.forEach((g) => {
      if (g.heads > 1) multiple.push(g.label);
    });

    if (multiple.length) {
      return {
        valid: false,
        error: `Multiple Heads in: ${multiple.join(", ")}`,
      };
    }

    return { valid: true, error: "" };
  };

  // ---------- handlers: project form ----------
  const handleProjectInput = (e) => {
    const { name, value } = e.target;
    if (name === "clientId") {
      const selected = clients.find((c) => String(c.id) === String(value));
      setProjectForm((f) => ({
        ...f,
        clientId: value,
        clientName: selected ? selected.name : "",
      }));
      return;
    }
    setProjectForm((f) => ({ ...f, [name]: value }));
  };

  const toggleWorkingDay = (day) => {
    setProjectForm((f) => {
      const current = f.workingDays || [];
      return {
        ...f,
        workingDays: current.includes(day)
          ? current.filter((d) => d !== day)
          : [...current, day],
      };
    });
  };

  // ---------- handlers: resource sub-form ----------
  const handleResourceInput = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "empId") {
      const selectedResource = availableResources.find(
        (res) => String(res.id) === String(value)
      );
      setResourceSubForm((f) => ({
        ...f,
        empId: value,
        resourceName: selectedResource ? selectedResource.name : "",
      }));
      return;
    }

    if (name === "departmentSelect") {
      setSelectedDepartmentId(value || "");
      const deptName = deptNameById(value);
      setResourceSubForm((f) => ({ ...f, department: deptName }));
      return;
    }

    if (name === "isTeamHead") {
      const willBeHead = type === "checkbox" ? checked : toBool(value);
      setResourceSubForm((f) => ({ ...f, isTeamHead: willBeHead }));
      return;
    }

    // if (name === "departmentType") {
    //   // when parent department changes, clear chosen sub-dept so it can't mismatch
    //   const selectedParent = parentDepartments.find(
    //     (d) => String(d.id) === String(value)
    //   );
    //   setSelectedDepartmentId("");
    //   setResourceSubForm((f) => ({
    //     ...f,
    //     departmentType: selectedParent ? selectedParent.department_type : "",
    //     departmentParentId: value,
    //     departmentParentName: selectedParent
    //       ? selectedParent.department_name
    //       : "", // ✅ ADD THIS
    //     department: "",
    //   }));
    //   return;
    // }

    // if (name === "departmentType") {
    //   // when parent department changes, clear chosen sub-dept so it can't mismatch
    //   const selectedParent = parentDepartments.find(
    //     (d) => String(d.id) === String(value)
    //   );
    //   setSelectedDepartmentId("");
    //   setResourceSubForm((f) => ({
    //     ...f,
    //     departmentType: selectedParent ? selectedParent.department_type : "",
    //     departmentParentId: value || "",
    //     departmentParentName: selectedParent
    //       ? selectedParent.department_name
    //       : "",
    //     department: "", // Clear sub-department when parent changes
    //   }));
    //   return;
    // }

    if (name === "departmentType") {
      console.log("🔍 [handleResourceInput] departmentType changed");
      console.log("  📥 Input value:", value);
      console.log(
        "  📋 All parent departments:",
        parentDepartments.map((d) => ({
          id: d.id,
          name: d.department_name,
          type: d.department_type,
        }))
      );

      const selectedParent = parentDepartments.find(
        (d) => String(d.id) === String(value)
      );

      console.log(
        "  ✅ Found parent:",
        selectedParent
          ? {
              id: selectedParent.id,
              name: selectedParent.department_name,
              type: selectedParent.department_type,
            }
          : "NOT FOUND"
      );

      setSelectedDepartmentId("");

      const updatedForm = {
        ...resourceSubForm,
        departmentType: selectedParent ? selectedParent.department_type : "",
        departmentParentId: value || "",
        departmentParentName: selectedParent
          ? selectedParent.department_name
          : "",
        department: "",
      };

      console.log("  💾 Setting resourceSubForm to:", {
        departmentType: updatedForm.departmentType,
        departmentParentId: updatedForm.departmentParentId,
        departmentParentName: updatedForm.departmentParentName,
        department: updatedForm.department,
      });

      setResourceSubForm(updatedForm);
      return;
    }

    if (name === "departmentHead") {
      setSelectedHeadName(value || "");
      setResourceSubForm((f) => ({ ...f, departmentHead: value || "" }));
      return;
    }

    setResourceSubForm((f) => ({ ...f, [name]: value }));
  };

  // const saveResource = () => {
  //   if (!resourceSubForm.empId) {
  //     alert("Resource is required.");
  //     return;
  //   }
  //   if (!selectedDepartmentId) {
  //     alert("Sub Department is required.");
  //     return;
  //   }

  //   const updated = [...(projectForm.resources || [])];

  //   // ✅ FIX: Get the correct parent department name
  //   // const selectedParent = parentDepartments.find(
  //   //   (d) => String(d.id) === String(resourceSubForm.departmentParentId)
  //   // );

  //   // const newResource = {
  //   //   ...resourceSubForm,
  //   //   departmentType: selectedParent
  //   //     ? selectedParent.department_type
  //   //     : resourceSubForm.departmentType,
  //   //   departmentParentName: selectedParent
  //   //     ? selectedParent.department_name
  //   //     : "", // ✅ ADD THIS
  //   //   department: deptNameById(selectedDepartmentId),
  //   // };

  //   // ✅ Get the parent department
  //   const selectedParent = parentDepartments.find(
  //     (d) => String(d.id) === String(resourceSubForm.departmentParentId)
  //   );

  //   const newResource = {
  //     ...resourceSubForm,
  //     departmentType: selectedParent ? selectedParent.department_type : "",
  //     departmentParentId: resourceSubForm.departmentParentId || "",
  //     departmentParentName: selectedParent
  //       ? selectedParent.department_name
  //       : "",
  //     department: deptNameById(selectedDepartmentId),
  //   };

  //   console.log("🔍 saveResource - Creating new resource:", {
  //     selectedParent,
  //     departmentType: newResource.departmentType,
  //     departmentParentId: newResource.departmentParentId,
  //     departmentParentName: newResource.departmentParentName,
  //     department: newResource.department,
  //   });

  // const saveResource = () => {
  //   if (!resourceSubForm.empId) {
  //     alert("Resource is required.");
  //     return;
  //   }
  //   if (!resourceSubForm.departmentParentId) {
  //     alert("Department Name is required.");
  //     return;
  //   }
  //   if (!selectedDepartmentId) {
  //     alert("Sub Department is required.");
  //     return;
  //   }

  //   const updated = [...(projectForm.resources || [])];

  //   // ✅ CRITICAL FIX: Always get fresh parent department data
  //   const selectedParent = parentDepartments.find(
  //     (d) => String(d.id) === String(resourceSubForm.departmentParentId)
  //   );

  //   if (!selectedParent) {
  //     alert("Invalid parent department selected.");
  //     return;
  //   }

  //   const newResource = {
  //     ...resourceSubForm,
  //     departmentType: selectedParent.department_type, // ✅ Use parent's type directly
  //     departmentParentId: selectedParent.id,
  //     departmentParentName: selectedParent.department_name,
  //     department: deptNameById(selectedDepartmentId),
  //   };

  //   console.log("🔍 saveResource - Creating new resource:", {
  //     selectedParentId: selectedParent.id,
  //     selectedParentName: selectedParent.department_name,
  //     selectedParentType: selectedParent.department_type,
  //     finalResource: newResource,
  //   });

  //   // ensure single head per group
  //   if (toBool(newResource.isTeamHead)) {
  //     const grp = groupKey(newResource);
  //     const existingHeadIdx = updated.findIndex(
  //       (r, i) =>
  //         groupKey(r) === grp &&
  //         toBool(r.isTeamHead) === true &&
  //         (editingResourceIndex === null || i !== editingResourceIndex)
  //     );
  //     if (existingHeadIdx !== -1) {
  //       const ok = window.confirm(
  //         "A Team Head already exists for this sub-department. Do you want to replace them?"
  //       );
  //       if (!ok) {
  //         newResource.isTeamHead = false;
  //       }
  //     }
  //     if (toBool(newResource.isTeamHead)) {
  //       for (let i = 0; i < updated.length; i++) {
  //         if (groupKey(updated[i]) === grp) {
  //           updated[i] = { ...updated[i], isTeamHead: false };
  //         }
  //       }
  //     }
  //   }

  //   if (editingResourceIndex !== null)
  //     updated[editingResourceIndex] = newResource;
  //   else updated.push(newResource);

  //   setProjectForm((f) => ({ ...f, resources: updated }));

  //   // keep type/sub-dept sticky for bulk entry
  //   setResourceSubForm((f) => ({
  //     ...initialResourceSubForm,
  //     departmentType: f.departmentType,
  //     departmentParentId: f.departmentParentId,
  //     departmentParentName: f.departmentParentName, // ✅ ADD THIS
  //     department: f.department,
  //   }));
  //   setEditingResourceIndex(null);
  //   setSelectedHeadName("");
  // };

  const saveResource = () => {
    console.log("🚀 [saveResource] Starting...");
    console.log("  📋 Current resourceSubForm:", {
      empId: resourceSubForm.empId,
      resourceName: resourceSubForm.resourceName,
      departmentType: resourceSubForm.departmentType,
      departmentParentId: resourceSubForm.departmentParentId,
      departmentParentName: resourceSubForm.departmentParentName,
      department: resourceSubForm.department,
      selectedDepartmentId: selectedDepartmentId,
    });

    if (!resourceSubForm.empId) {
      alert("Resource is required.");
      return;
    }
    if (!resourceSubForm.departmentParentId) {
      alert("Department Name is required.");
      console.log("  ❌ Validation failed: No departmentParentId");
      return;
    }
    if (!selectedDepartmentId) {
      alert("Sub Department is required.");
      console.log("  ❌ Validation failed: No selectedDepartmentId");
      return;
    }

    console.log("  🔍 Looking up parent department...");
    console.log(
      "  📋 All parent departments:",
      parentDepartments.map((d) => ({
        id: d.id,
        name: d.department_name,
        type: d.department_type,
      }))
    );

    const selectedParent = parentDepartments.find(
      (d) => String(d.id) === String(resourceSubForm.departmentParentId)
    );

    console.log(
      "  ✅ Found parent by ID:",
      selectedParent
        ? {
            id: selectedParent.id,
            name: selectedParent.department_name,
            type: selectedParent.department_type,
          }
        : "NOT FOUND"
    );

    if (!selectedParent) {
      alert("Invalid parent department selected.");
      console.log(
        "  ❌ ERROR: Could not find parent department with ID:",
        resourceSubForm.departmentParentId
      );
      return;
    }

    const updated = [...(projectForm.resources || [])];

    const newResource = {
      ...resourceSubForm,
      departmentType: selectedParent.department_type,
      departmentParentId: selectedParent.id,
      departmentParentName: selectedParent.department_name,
      department: deptNameById(selectedDepartmentId),
    };

    console.log("  💾 New resource object created:", {
      empId: newResource.empId,
      resourceName: newResource.resourceName,
      departmentType: newResource.departmentType,
      departmentParentId: newResource.departmentParentId,
      departmentParentName: newResource.departmentParentName,
      department: newResource.department,
    });

    // ensure single head per group
    if (toBool(newResource.isTeamHead)) {
      const grp = groupKey(newResource);
      const existingHeadIdx = updated.findIndex(
        (r, i) =>
          groupKey(r) === grp &&
          toBool(r.isTeamHead) === true &&
          (editingResourceIndex === null || i !== editingResourceIndex)
      );
      if (existingHeadIdx !== -1) {
        const ok = window.confirm(
          "A Team Head already exists for this sub-department. Do you want to replace them?"
        );
        if (!ok) {
          newResource.isTeamHead = false;
        }
      }
      if (toBool(newResource.isTeamHead)) {
        for (let i = 0; i < updated.length; i++) {
          if (groupKey(updated[i]) === grp) {
            updated[i] = { ...updated[i], isTeamHead: false };
          }
        }
      }
    }

    if (editingResourceIndex !== null) {
      updated[editingResourceIndex] = newResource;
      console.log(
        "  ✏️ Updated existing resource at index:",
        editingResourceIndex
      );
    } else {
      updated.push(newResource);
      console.log("  ➕ Added new resource to array");
    }

    console.log(
      "  📦 Final resources array:",
      updated.map((r) => ({
        name: r.resourceName,
        type: r.departmentType,
        parentId: r.departmentParentId,
        parentName: r.departmentParentName,
        dept: r.department,
      }))
    );

    setProjectForm((f) => ({ ...f, resources: updated }));

    setResourceSubForm((f) => ({
      ...initialResourceSubForm,
      departmentType: f.departmentType,
      departmentParentId: f.departmentParentId,
      departmentParentName: f.departmentParentName,
      department: f.department,
    }));

    setEditingResourceIndex(null);
    setSelectedHeadName("");

    console.log("  ✅ [saveResource] Completed successfully");
  };

  const editResource = (idx) => {
    const r = projectForm.resources[idx];
    setResourceSubForm({
      ...initialResourceSubForm,
      ...r,
      isTeamHead: toBool(r.isTeamHead),
    });
    setEditingResourceIndex(idx);
    setSelectedDepartmentId(deptIdByName(r.department));
    setSelectedHeadName(r.departmentHead || "");
  };

  const removeResource = (idx) => {
    setProjectForm((f) => ({
      ...f,
      resources: f.resources.filter((_, i) => i !== idx),
    }));
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();

    const headCheck = validateHeads(projectForm.resources || []);
    if (!headCheck.valid) {
      alert(`Cannot save project.\n${headCheck.error}`);
      return;
    }

    try {
      const managersArray = Array.isArray(projectForm.projectManagers)
        ? projectForm.projectManagers
        : (projectForm.projectManagers || "")
            .toString()
            .split(",")
            .map((m) => m.trim())
            .filter(Boolean);

      const payload = {
        ...projectForm,
        projectManagers: managersArray,
        workingDays: (projectForm.workingDays || []).join(","),
      };

      // 1) create or update project
      let projectId;
      if (editingProjectIndex > -1) {
        projectId = projects[editingProjectIndex].id;
        await axios.put(`${API_URL}/projects/${projectId}`, payload);
        // 2) remove old resources to avoid duplicates
        await axios.delete(`${API_URL}/projects/${projectId}/resources`);
      } else {
        const res = await axios.post(`${API_URL}/projects`, payload);
        projectId = res?.data?.id;
      }
      if (!projectId) throw new Error("Invalid project id after save.");

      // 3) ✅ MOVED HERE: de-dupe resources BEFORE using them
      const inputResources = Array.isArray(projectForm.resources)
        ? projectForm.resources
        : [];
      const seen = new Set();
      const deduped = [];
      for (const r of inputResources) {
        const key = [
          r.empId || "",
          r.departmentType || "",
          r.department || "",
          r.startDate || "",
          r.endDate || "",
        ].join("|");
        if (!seen.has(key)) {
          seen.add(key);
          deduped.push(r);
        }
      }

      // 4) ✅ NOW we can use 'deduped' with debug logs
      // console.log("🔍 DEBUG: Starting resource save process");
      // console.log("Project ID:", projectId);
      // console.log("Resources to save:", deduped);

      // for (const r of deduped) {
      //   let finalEmpId = r.empId;
      //   if (!finalEmpId && r.resourceName) {
      //     const match = availableResources.find(
      //       (x) => x.name === r.resourceName
      //     );
      //     if (match) finalEmpId = match.id;
      //   }
      //   if (!finalEmpId) {
      //     console.warn("⚠️ Skipping resource - no valid empId:", r);
      //     continue;
      //   }

      //   // const resourcePayload = {
      //   //   project_id: projectId,
      //   //   client_id: payload.clientId,
      //   //   emp_id: finalEmpId,
      //   //   department_type: r.departmentType || null,
      //   //   department: r.department || null,
      //   //   department_parent_id: r.departmentParentId || null, // ✅ ADD THIS (optional)
      //   //   start_date: r.startDate || null,
      //   //   end_date: r.endDate || null,
      //   //   allocation: r.allocation || null,
      //   //   allocation_type: r.allocationType || null,
      //   //   billing_rate:
      //   //     r.billingRate === "" || r.billingRate == null
      //   //       ? null
      //   //       : Number(r.billingRate),
      //   //   billing_role: r.billingRole || null,
      //   //   hours_spent_allocated:
      //   //     r.hours === "" || r.hours == null
      //   //       ? 0
      //   //       : Number(String(r.hours).replace(/[^0-9.]/g, "")),
      //   //   is_team_head: toBool(r.isTeamHead) ? 1 : 0,
      //   //   department_head: r.departmentHead || "",
      //   // };

      //   // ✅ FIX: Get the correct parent department type
      //   const selectedParent = parentDepartments.find(
      //     (d) => String(d.id) === String(r.departmentParentId)
      //   );
      //   const correctDepartmentType = selectedParent
      //     ? selectedParent.department_type
      //     : r.departmentType || null;

      //   console.log("🔍 Resource save debug:", {
      //     resourceName: r.resourceName,
      //     departmentParentId: r.departmentParentId,
      //     departmentParentName: r.departmentParentName,
      //     selectedParent: selectedParent,
      //     correctDepartmentType: correctDepartmentType,
      //     subDepartment: r.department,
      //   });

      //   const resourcePayload = {
      //     project_id: projectId,
      //     client_id: payload.clientId,
      //     emp_id: finalEmpId,
      //     department_type: correctDepartmentType, // ✅ Use the correct type
      //     department: r.department || null,
      //     department_parent_id: r.departmentParentId || null,
      //     start_date: r.startDate || null,
      //     end_date: r.endDate || null,
      //     allocation: r.allocation || null,
      //     allocation_type: r.allocationType || null,
      //     billing_rate:
      //       r.billingRate === "" || r.billingRate == null
      //         ? null
      //         : Number(r.billingRate),
      //     billing_role: r.billingRole || null,
      //     hours_spent_allocated:
      //       r.hours === "" || r.hours == null
      //         ? 0
      //         : Number(String(r.hours).replace(/[^0-9.]/g, "")),
      //     is_team_head: toBool(r.isTeamHead) ? 1 : 0,
      //     department_head: r.departmentHead || "",
      //   };

      //   console.log("📤 Sending resource payload:", resourcePayload);

      //   try {
      //     const response = await axios.post(
      //       `${API_URL}/resources`,
      //       resourcePayload
      //     );
      //     console.log("✅ Resource saved successfully:", response.data);
      //   } catch (err) {
      //     console.error("❌ Error saving resource:", err);
      //     console.error("Error response:", err.response?.data);
      //     console.error("Error status:", err.response?.status);
      //     console.error("Failed payload:", resourcePayload);
      //     throw err; // Re-throw to trigger the outer catch
      //   }
      // }

      // 4) Save resources with correct department type
      console.log("🔍 DEBUG: Starting resource save process");
      console.log("Project ID:", projectId);
      console.log("Resources to save:", deduped);

      // for (const r of deduped) {
      //   let finalEmpId = r.empId;
      //   if (!finalEmpId && r.resourceName) {
      //     const match = availableResources.find(
      //       (x) => x.name === r.resourceName
      //     );
      //     if (match) finalEmpId = match.id;
      //   }
      //   if (!finalEmpId) {
      //     console.warn("⚠️ Skipping resource - no valid empId:", r);
      //     continue;
      //   }

      //   // ✅ FIX: Get the correct parent department type
      //   const selectedParent = parentDepartments.find(
      //     (d) => String(d.id) === String(r.departmentParentId)
      //   );

      //   const correctDepartmentType = selectedParent
      //     ? selectedParent.department_type
      //     : r.departmentType || null;

      console.log("🌐 [handleProjectSubmit] Starting resource save to backend");
      console.log("  📦 Project ID:", projectId);
      console.log(
        "  📋 Resources to save (deduped):",
        deduped.map((r) => ({
          name: r.resourceName,
          empId: r.empId,
          type: r.departmentType,
          parentId: r.departmentParentId,
          parentName: r.departmentParentName,
          dept: r.department,
        }))
      );
      console.log(
        "  📋 All parent departments available:",
        parentDepartments.map((d) => ({
          id: d.id,
          name: d.department_name,
          type: d.department_type,
        }))
      );

      // for (const r of deduped) {
      //   let finalEmpId = r.empId;
      //   if (!finalEmpId && r.resourceName) {
      //     const match = availableResources.find(
      //       (x) => x.name === r.resourceName
      //     );
      //     if (match) finalEmpId = match.id;
      //   }
      //   if (!finalEmpId) {
      //     console.warn("⚠️ Skipping resource - no valid empId:", r);
      //     continue;
      //   }

      //   // ✅ CRITICAL FIX: Always verify parent department exists and use its type
      //   const selectedParent = parentDepartments.find(
      //     (d) => String(d.id) === String(r.departmentParentId)
      //   );

      //   if (!selectedParent) {
      //     console.error(
      //       "❌ ERROR: Cannot find parent department for resource:",
      //       {
      //         resourceName: r.resourceName,
      //         departmentParentId: r.departmentParentId,
      //         availableParents: parentDepartments.map((p) => ({
      //           id: p.id,
      //           name: p.department_name,
      //           type: p.department_type,
      //         })),
      //       }
      //     );
      //     continue; // Skip this resource if parent department not found
      //   }

      //   const correctDepartmentType = selectedParent.department_type; // ✅ Always use parent's type

      //   console.log("🔍 Resource save debug:", {
      //     resourceName: r.resourceName,
      //     departmentParentId: r.departmentParentId,
      //     departmentParentName: r.departmentParentName,
      //     selectedParent: selectedParent,
      //     correctDepartmentType: correctDepartmentType,
      //     subDepartment: r.department,
      //   });

      //   const resourcePayload = {
      //     project_id: projectId,
      //     client_id: payload.clientId,
      //     emp_id: finalEmpId,
      //     department_type: correctDepartmentType, // ✅ Use the correct type
      //     department: r.department || null,
      //     department_parent_id: r.departmentParentId || null, // ✅ ADD THIS
      //     start_date: r.startDate || null,
      //     end_date: r.endDate || null,
      //     allocation: r.allocation || null,
      //     allocation_type: r.allocationType || null,
      //     billing_rate:
      //       r.billingRate === "" || r.billingRate == null
      //         ? null
      //         : Number(r.billingRate),
      //     billing_role: r.billingRole || null,
      //     hours_spent_allocated:
      //       r.hours === "" || r.hours == null
      //         ? 0
      //         : Number(String(r.hours).replace(/[^0-9.]/g, "")),
      //     is_team_head: toBool(r.isTeamHead) ? 1 : 0,
      //     department_head: r.departmentHead || "",
      //   };

      //   console.log("📤 Sending resource payload:", resourcePayload);

      //   try {
      //     const response = await axios.post(
      //       `${API_URL}/resources`,
      //       resourcePayload
      //     );
      //     console.log("✅ Resource saved successfully:", response.data);
      //   } catch (err) {
      //     console.error("❌ Error saving resource:", err);
      //     console.error("Error response:", err.response?.data);
      //     console.error("Error status:", err.response?.status);
      //     console.error("Failed payload:", resourcePayload);
      //     throw err;
      //   }
      // }

      for (const r of deduped) {
        console.log("\n  🔄 Processing resource:", r.resourceName);
        console.log("    📥 Resource data:", {
          empId: r.empId,
          departmentType: r.departmentType,
          departmentParentId: r.departmentParentId,
          departmentParentName: r.departmentParentName,
          department: r.department,
        });

        let finalEmpId = r.empId;
        if (!finalEmpId && r.resourceName) {
          const match = availableResources.find(
            (x) => x.name === r.resourceName
          );
          if (match) finalEmpId = match.id;
        }
        if (!finalEmpId) {
          console.warn("    ⚠️ Skipping resource - no valid empId");
          continue;
        }

        console.log(
          "    🔍 Looking up parent department with ID:",
          r.departmentParentId
        );

        const selectedParent = parentDepartments.find(
          (d) => String(d.id) === String(r.departmentParentId)
        );

        console.log(
          "    ✅ Found parent:",
          selectedParent
            ? {
                id: selectedParent.id,
                name: selectedParent.department_name,
                type: selectedParent.department_type,
              }
            : "NOT FOUND"
        );

        if (!selectedParent) {
          console.error("    ❌ ERROR: Cannot find parent department!");
          console.error("    📋 Searched for ID:", r.departmentParentId);
          console.error(
            "    📋 Available parent IDs:",
            parentDepartments.map((p) => p.id)
          );
          continue;
        }

        const correctDepartmentType = selectedParent.department_type;

        console.log(
          "    ✅ Final department type to save:",
          correctDepartmentType
        );

        const resourcePayload = {
          project_id: projectId,
          client_id: payload.clientId,
          emp_id: finalEmpId,
          department_type: correctDepartmentType,
          department: r.department || null,
          department_parent_id: r.departmentParentId || null,
          start_date: r.startDate || null,
          end_date: r.endDate || null,
          allocation: r.allocation || null,
          allocation_type: r.allocationType || null,
          billing_rate:
            r.billingRate === "" || r.billingRate == null
              ? null
              : Number(r.billingRate),
          billing_role: r.billingRole || null,
          hours_spent_allocated:
            r.hours === "" || r.hours == null
              ? 0
              : Number(String(r.hours).replace(/[^0-9.]/g, "")),
          is_team_head: toBool(r.isTeamHead) ? 1 : 0,
          department_head: r.departmentHead || "",
        };

        console.log("    📤 Sending payload to backend:", resourcePayload);

        try {
          const response = await axios.post(
            `${API_URL}/resources`,
            resourcePayload
          );
          console.log("    ✅ Backend response:", response.data);
        } catch (err) {
          console.error("    ❌ Backend error:", {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status,
            payload: resourcePayload,
          });
          throw err;
        }
      }

      console.log("✅ [handleProjectSubmit] All resources saved successfully");

      // 5) reset + refresh
      setProjectForm(initialProjectForm);
      setEditingProjectIndex(-1);
      setShowProjectForm(false);
      setResourceSubForm(initialResourceSubForm);
      setEditingResourceIndex(null);
      setSelectedDepartmentId("");
      setSelectedHeadName("");
      await fetchProjects();
    } catch (err) {
      console.error("Error saving project/resources:", err);
      alert("Failed to save project or resource details.");
    }
  };

  // const handleEditProject = async (idx) => {
  //   const project = projects[idx];
  //   const formState = { ...initialProjectForm, ...project };
  //   formState.clientId = String(
  //     project.clientId ||
  //       (clients.find((c) => c.name === project.clientName)?.id ?? "")
  //   );
  //   formState.projectManagers = (project.projectManagers || [])
  //     .map((name) => availableResources.find((res) => res.name === name)?.id)
  //     .filter(Boolean);
  // const handleEditProject = async (idx) => {
  //   const project = projects[idx];
  //   const formState = { ...initialProjectForm, ...project };
  //   formState.clientId = String(
  //     project.clientId ||
  //       (clients.find((c) => c.name === project.clientName)?.id ?? "")
  //   );

  //   // ✅ FIX: Handle both ID-based and name-based project managers
  //   let managerIds = [];
  //   if (Array.isArray(project.projectManagers)) {
  //     managerIds = project.projectManagers
  //       .map((manager) => {
  //         // Check if it's already an ID (number or numeric string)
  //         if (typeof manager === "number" || !isNaN(manager)) {
  //           return String(manager);
  //         }
  //         // Otherwise, it's a name - find the ID
  //         const found = availableResources.find((res) => res.name === manager);
  //         return found ? String(found.id) : null;
  //       })
  //       .filter(Boolean);
  //   } else if (typeof project.projectManagers === "string") {
  //     // Handle comma-separated string of names or IDs
  //     const managers = project.projectManagers
  //       .split(",")
  //       .map((m) => m.trim())
  //       .filter(Boolean);
  //     managerIds = managers
  //       .map((manager) => {
  //         if (!isNaN(manager)) {
  //           return String(manager);
  //         }
  //         const found = availableResources.find((res) => res.name === manager);
  //         return found ? String(found.id) : null;
  //       })
  //       .filter(Boolean);
  //   }

  //   formState.projectManagers = managerIds;

  //   formState.workingDays =
  //     typeof project.workingDays === "string"
  //       ? project.workingDays.split(",").filter(Boolean)
  //       : Array.isArray(project.workingDays)
  //       ? project.workingDays
  //       : [];

  //   // ✅ FIX: Fetch resources with proper mapping
  //   if (project.id) {
  //     try {
  //       const fetchedResources = await fetchProjectResources(project.id);

  //       // Map resources with proper empId and resourceName
  //       // formState.resources = fetchedResources.map((r) => {
  //       //   const employee = availableResources.find(
  //       //     (emp) => String(emp.id) === String(r.empId)
  //       //   );

  //       //   return {
  //       //     ...r,
  //       //     empId: r.empId,
  //       //     resourceName: employee
  //       //       ? employee.name
  //       //       : r.resourceName || "Unknown",
  //       //   };
  //       // });

  //       // Map resources with proper empId, resourceName, and parent department name
  //       // formState.resources = fetchedResources.map((r) => {
  //       //   const employee = availableResources.find(
  //       //     (emp) => String(emp.id) === String(r.empId)
  //       //   );

  //       //   // ✅ FIX: Find parent department name
  //       //   const parentDept = parentDepartments.find(
  //       //     (d) => String(d.id) === String(r.departmentParentId)
  //       //   );

  //       //   return {
  //       //     ...r,
  //       //     empId: r.empId,
  //       //     resourceName: employee
  //       //       ? employee.name
  //       //       : r.resourceName || "Unknown",
  //       //     departmentParentName: parentDept
  //       //       ? parentDept.department_name
  //       //       : r.departmentType, // ✅ ADD THIS
  //       //   };
  //       // });
  //       // formState.resources = fetchedResources.map((r) => {
  //       //   const employee = availableResources.find(
  //       //     (emp) => String(emp.id) === String(r.empId)
  //       //   );

  //       //   // ✅ FIX: Find parent department by matching department_type
  //       //   const parentDept = parentDepartments.find(
  //       //     (d) => d.department_type === r.departmentType
  //       //   );

  //       //   console.log("🔍 Edit project resource mapping:", {
  //       //     resourceName: r.resourceName,
  //       //     departmentType: r.departmentType,
  //       //     department: r.department,
  //       //     foundParent: parentDept,
  //       //   });

  //       //   return {
  //       //     ...r,
  //       //     empId: r.empId,
  //       //     resourceName: employee
  //       //       ? employee.name
  //       //       : r.resourceName || "Unknown",
  //       //     departmentType: r.departmentType, // ✅ Keep the original type
  //       //     departmentParentId: parentDept ? parentDept.id : null, // ✅ Set the correct parent ID
  //       //     departmentParentName: parentDept
  //       //       ? parentDept.department_name
  //       //       : r.departmentType,
  //       //     department: r.department,
  //       //   };
  //       // });

  //       formState.resources = fetchedResources.map((r) => {
  //         const employee = availableResources.find(
  //           (emp) => String(emp.id) === String(r.empId)
  //         );

  //         // ✅ CRITICAL FIX: Find parent by stored parent_id first, fallback to type matching
  //         let parentDept = null;

  //         if (r.departmentParentId) {
  //           parentDept = parentDepartments.find(
  //             (d) => String(d.id) === String(r.departmentParentId)
  //           );
  //         }

  //         // Fallback: try to match by department type
  //         if (!parentDept && r.departmentType) {
  //           parentDept = parentDepartments.find(
  //             (d) => d.department_type === r.departmentType
  //           );
  //         }

  //         console.log("🔍 Edit project resource mapping:", {
  //           resourceName: r.resourceName,
  //           storedParentId: r.departmentParentId,
  //           storedType: r.departmentType,
  //           department: r.department,
  //           foundParent: parentDept
  //             ? {
  //                 id: parentDept.id,
  //                 name: parentDept.department_name,
  //                 type: parentDept.department_type,
  //               }
  //             : null,
  //         });

  //         return {
  //           ...r,
  //           empId: r.empId,
  //           resourceName: employee
  //             ? employee.name
  //             : r.resourceName || "Unknown",
  //           departmentType: r.departmentType, // ✅ Keep the original type
  //           departmentParentId: parentDept ? parentDept.id : null, // ✅ Set the correct parent ID
  //           departmentParentName: parentDept
  //             ? parentDept.department_name
  //             : r.departmentType,
  //           department: r.department,
  //         };
  //       });
  //     } catch {
  //       formState.resources = (project.resources || []).map((r) => {
  //         const employee = availableResources.find(
  //           (emp) => String(emp.id) === String(r.empId)
  //         );
  //         return mapResourceFromApi({
  //           ...r,
  //           resourceName: employee
  //             ? employee.name
  //             : r.resourceName || "Unknown",
  //         });
  //       });
  //     }
  //   } else {
  //     formState.resources = (project.resources || []).map((r) => {
  //       const employee = availableResources.find(
  //         (emp) => String(emp.id) === String(r.empId)
  //       );
  //       return mapResourceFromApi({
  //         ...r,
  //         resourceName: employee ? employee.name : r.resourceName || "Unknown",
  //       });
  //     });
  //   }

  //   setProjectForm(formState);
  //   setEditingProjectIndex(idx);
  //   setShowProjectForm(true);
  //   setResourceSubForm(initialResourceSubForm);
  //   setEditingResourceIndex(null);
  //   setSelectedDepartmentId("");
  //   setSelectedHeadName("");
  // };

  // Replace your existing handleEditProject function with this fixed version:

  const handleEditProject = async (idx) => {
    const project = projects[idx];
    const formState = { ...initialProjectForm, ...project };

    formState.clientId = String(
      project.clientId ||
        (clients.find((c) => c.name === project.clientName)?.id ?? "")
    );

    // ✅ FIX: Properly resolve project manager IDs
    console.log("🔍 Original projectManagers:", project.projectManagers);
    console.log("🔍 Available resources:", availableResources);

    let managerIds = [];

    if (Array.isArray(project.projectManagers)) {
      managerIds = project.projectManagers
        .map((manager) => {
          // Check if it's already an ID (number or numeric string)
          if (typeof manager === "number" || !isNaN(manager)) {
            const id = String(manager);
            console.log(`✅ Found numeric ID: ${id}`);
            return id;
          }

          // Otherwise, it's a name - find the ID
          const found = availableResources.find(
            (res) =>
              res.name === manager ||
              res.id === manager ||
              String(res.id) === String(manager)
          );

          if (found) {
            console.log(`✅ Matched name "${manager}" to ID: ${found.id}`);
            return String(found.id);
          }

          console.warn(`⚠️ Could not match manager: ${manager}`);
          return null;
        })
        .filter(Boolean);
    } else if (typeof project.projectManagers === "string") {
      // Handle comma-separated string of names or IDs
      const managers = project.projectManagers
        .split(",")
        .map((m) => m.trim())
        .filter(Boolean);

      managerIds = managers
        .map((manager) => {
          if (!isNaN(manager)) {
            return String(manager);
          }
          const found = availableResources.find((res) => res.name === manager);
          return found ? String(found.id) : null;
        })
        .filter(Boolean);
    }

    console.log("✅ Final resolved manager IDs:", managerIds);
    formState.projectManagers = managerIds;

    formState.workingDays =
      typeof project.workingDays === "string"
        ? project.workingDays.split(",").filter(Boolean)
        : Array.isArray(project.workingDays)
        ? project.workingDays
        : [];

    // ✅ FIX: Fetch resources with proper mapping
    if (project.id) {
      try {
        const fetchedResources = await fetchProjectResources(project.id);

        formState.resources = fetchedResources.map((r) => {
          const employee = availableResources.find(
            (emp) => String(emp.id) === String(r.empId)
          );

          // ✅ CRITICAL FIX: Find parent department by stored parent_id first, fallback to type matching
          let parentDept = null;

          if (r.departmentParentId) {
            parentDept = parentDepartments.find(
              (d) => String(d.id) === String(r.departmentParentId)
            );
          }

          // Fallback: try to match by department type
          if (!parentDept && r.departmentType) {
            parentDept = parentDepartments.find(
              (d) => d.department_type === r.departmentType
            );
          }

          console.log("🔍 Edit project resource mapping:", {
            resourceName: r.resourceName,
            storedParentId: r.departmentParentId,
            storedType: r.departmentType,
            department: r.department,
            foundParent: parentDept
              ? {
                  id: parentDept.id,
                  name: parentDept.department_name,
                  type: parentDept.department_type,
                }
              : null,
          });

          return {
            ...r,
            empId: r.empId,
            resourceName: employee
              ? employee.name
              : r.resourceName || "Unknown",
            departmentType: r.departmentType,
            departmentParentId: parentDept ? parentDept.id : null,
            departmentParentName: parentDept
              ? parentDept.department_name
              : r.departmentType,
            department: r.department,
          };
        });
      } catch {
        formState.resources = (project.resources || []).map((r) => {
          const employee = availableResources.find(
            (emp) => String(emp.id) === String(r.empId)
          );
          return mapResourceFromApi({
            ...r,
            resourceName: employee
              ? employee.name
              : r.resourceName || "Unknown",
          });
        });
      }
    } else {
      formState.resources = (project.resources || []).map((r) => {
        const employee = availableResources.find(
          (emp) => String(emp.id) === String(r.empId)
        );
        return mapResourceFromApi({
          ...r,
          resourceName: employee ? employee.name : r.resourceName || "Unknown",
        });
      });
    }

    console.log("📋 Final form state:", {
      projectManagers: formState.projectManagers,
      clientId: formState.clientId,
      name: formState.name,
    });

    setProjectForm(formState);
    setEditingProjectIndex(idx);
    setShowProjectForm(true);
    setResourceSubForm(initialResourceSubForm);
    setEditingResourceIndex(null);
    setSelectedDepartmentId("");
    setSelectedHeadName("");
  };

  const handleAddProject = () => {
    setProjectForm(initialProjectForm);
    setEditingProjectIndex(-1);
    setShowProjectForm(true);
    setResourceSubForm(initialResourceSubForm);
    setEditingResourceIndex(null);
    setSelectedDepartmentId("");
    setSelectedHeadName("");
  };

  const handleDeleteProject = async (projectId) => {
    if (
      !window.confirm(
        "Are you sure you want to permanently delete this project?"
      )
    )
      return;
    try {
      await axios.delete(`${API_URL}/projects/${projectId}`);
      alert("Project deleted successfully.");
      setProjects((prev) => prev.filter((p) => p.id !== Number(projectId)));
    } catch (err) {
      if (err.response && err.response.status === 404) {
        alert("Project already deleted. Removing it from the list.");
        setProjects((prev) => prev.filter((p) => p.id !== Number(projectId)));
      } else {
        console.error("Error deleting project:", err);
        alert("Failed to delete the project. Please try again.");
      }
    }
  };

  const closeForm = () => {
    setShowProjectForm(false);
    setEditingProjectIndex(-1);
    setProjectForm(initialProjectForm);
    setResourceSubForm(initialResourceSubForm);
    setEditingResourceIndex(null);
    setSelectedDepartmentId("");
    setSelectedHeadName("");
  };

  // ---------- modal: project view/edit ----------
  const handleStartModalEdit = async () => {
    try {
      const freshResources = viewingProject?.id
        ? await fetchProjectResources(viewingProject.id)
        : [];
      const projectToEdit = {
        ...viewingProject,
        resources: freshResources,
        projectManagers: Array.isArray(viewingProject.projectManagers)
          ? viewingProject.projectManagers.join(", ")
          : viewingProject.projectManagers,
        workingDays:
          typeof viewingProject.workingDays === "string"
            ? viewingProject.workingDays.split(",").filter(Boolean)
            : Array.isArray(viewingProject.workingDays)
            ? viewingProject.workingDays
            : [],
      };
      setModalFormData(projectToEdit);
      setIsModalEditing(true);
    } catch (err) {
      console.error("Error loading resources for modal edit:", err);
      const fallback = {
        ...viewingProject,
        resources: (modalResources || []).map((r) =>
          mapResourceFromApi({
            id: r.id,
            name: r.name,
            department_type: r.department_type,
            department: r.department,
            allocation: r.allocation,
            allocation_type: r.allocation_type,
            billing_role: r.role ?? r.billing_role,
            billing_rate: r.billing_rate,
            hours_spent_allocated: r.hours_spent_allocated ?? r.hours,
            start_date: r.start_date,
            end_date: r.end_date,
            is_team_head: r.is_team_head,
            department_head: r.department_head ?? "",
          })
        ),
        projectManagers: Array.isArray(viewingProject.projectManagers)
          ? viewingProject.projectManagers.join(", ")
          : viewingProject.projectManagers,
        workingDays:
          typeof viewingProject.workingDays === "string"
            ? viewingProject.workingDays.split(",").filter(Boolean)
            : [],
      };
      setModalFormData(fallback);
      setIsModalEditing(true);
    }
  };

  const startTeamEditing = async () => {
    if (!isModalEditing) {
      await handleStartModalEdit();
    }
    setActiveModalTab("team");
  };

  const handleCancelModalEdit = () => {
    setIsModalEditing(false);
    setModalFormData({});
    setResourceToAdd("");
    setEditFocusEmpId(null);
  };

  const handleModalInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "clientId") {
      const selected = clients.find((c) => String(c.id) === String(value));
      setModalFormData((f) => ({
        ...f,
        clientId: value,
        clientName: selected ? selected.name : "",
      }));
      return;
    }
    setModalFormData((prev) => ({ ...prev, [name]: value }));
  };

  // const handleModalResourceInputChange = (index, event) => {
  //   const { name, value, type, checked } = event.target;
  //   const updated = [...(modalFormData.resources || [])];

  //   if (name === "departmentSelect") {
  //     updated[index] = { ...updated[index], department: deptNameById(value) };
  //   }
  const handleModalResourceInputChange = (index, event) => {
    const { name, value, type, checked } = event.target;
    const updated = [...(modalFormData.resources || [])];

    // NEW: changing SAP/NON SAP resets sub-department for that row
    // if (name === "departmentType") {
    //   updated[index] = {
    //     ...updated[index],
    //     departmentType: value,
    //     department: "",
    //   };
    //   setModalFormData((prev) => ({ ...prev, resources: updated }));
    //   return;
    // }

    // NEW: changing parent department resets sub-department for that row
    if (name === "departmentType") {
      const selectedParent = parentDepartments.find(
        (d) => String(d.id) === String(value)
      );
      updated[index] = {
        ...updated[index],
        departmentType: selectedParent ? selectedParent.department_type : "",
        departmentParentId: value,
        department: "",
      };
      setModalFormData((prev) => ({ ...prev, resources: updated }));
      return;
    }

    if (name === "departmentSelect") {
      updated[index] = {
        ...updated[index],
        department: deptNameById(value),
      };
      setModalFormData((prev) => ({ ...prev, resources: updated }));
      return;
    } else if (name === "isTeamHead") {
      const willBeHead = type === "checkbox" ? checked : toBool(value);
      const groupDept = updated[index].department || "";
      const groupType = updated[index].departmentType || "";
      if (willBeHead) {
        const existingIdx = updated.findIndex(
          (r, i) =>
            i !== index &&
            (r.department || "") === groupDept &&
            (r.departmentType || "") === groupType &&
            toBool(r.isTeamHead)
        );
        if (existingIdx !== -1) {
          const ok = window.confirm(
            "A Team Head already exists for this sub-department. Do you want to replace them?"
          );
          if (!ok) return;
        }
      }
      for (let i = 0; i < updated.length; i++) {
        if (
          (updated[i].department || "") === groupDept &&
          (updated[i].departmentType || "") === groupType
        ) {
          updated[i] = { ...updated[i], isTeamHead: false };
        }
      }
      updated[index] = { ...updated[index], isTeamHead: willBeHead };
    } else {
      updated[index] = { ...updated[index], [name]: value };
    }

    setModalFormData((prev) => ({ ...prev, resources: updated }));
  };

  const handleModalSave = async () => {
    if (!modalFormData) return;

    const headCheck = validateHeads(modalFormData.resources || []);
    if (!headCheck.valid) {
      alert(`Cannot save changes.\n${headCheck.error}`);
      return;
    }

    try {
      const managersArray =
        typeof modalFormData.projectManagers === "string"
          ? modalFormData.projectManagers
              .split(",")
              .map((m) => m.trim())
              .filter(Boolean)
          : modalFormData.projectManagers;

      const selectedClient = clients.find(
        (c) => String(c.id) === String(modalFormData.clientId)
      );
      const finalClientName = selectedClient
        ? selectedClient.name
        : modalFormData.clientName;

      const payload = {
        ...modalFormData,
        projectManagers: managersArray,
        clientName: finalClientName,
        workingDays: (modalFormData.workingDays || []).join(","),
      };

      delete payload.resources;

      await axios.put(`${API_URL}/projects/${modalFormData.id}`, payload);
      await axios.delete(`${API_URL}/projects/${modalFormData.id}/resources`);

      // for (const r of modalFormData.resources || []) {
      //   const resourcePayload = {
      //     project_id: modalFormData.id,
      //     client_id: payload.clientId,
      //     emp_id: r.empId,
      //     department_type: r.departmentType || null,
      //     department: r.department || null,
      // for (const r of modalFormData.resources || []) {
      //   // ✅ FIX: Get the correct parent department type
      //   const selectedParent = parentDepartments.find(
      //     (d) => String(d.id) === String(r.departmentParentId)
      //   );
      //   const correctDepartmentType = selectedParent
      //     ? selectedParent.department_type
      //     : r.departmentType || null;

      //   console.log("🔍 Modal save resource debug:", {
      //     resourceName: r.resourceName,
      //     departmentParentId: r.departmentParentId,
      //     selectedParent: selectedParent,
      //     correctDepartmentType: correctDepartmentType,
      //     subDepartment: r.department,
      //   });

      //   const resourcePayload = {
      //     project_id: modalFormData.id,
      //     client_id: payload.clientId,
      //     emp_id: r.empId,
      //     department_type: correctDepartmentType, // ✅ Use the correct type
      //     department: r.department || null,
      //     department_parent_id: r.departmentParentId || null, // ✅ Make sure this is included
      //     start_date: r.startDate || null,
      //     end_date: r.endDate || null,
      //     allocation: r.allocation || null,
      //     allocation_type: r.allocationType || null,
      //     billing_rate:
      //       r.billingRate === "" || r.billingRate === null
      //         ? null
      //         : Number(r.billingRate),
      //     billing_role: r.billingRole || null,
      //     hours_spent_allocated:
      //       r.hours === "" || r.hours === null
      //         ? 0
      //         : Number(String(r.hours).replace(/[^0-9.]/g, "")),
      //     is_team_head: toBool(r.isTeamHead) ? 1 : 0,
      //     department_head: r.departmentHead || "",
      //   };
      //   await axios.post(`${API_URL}/resources`, resourcePayload);
      // }

      // for (const r of modalFormData.resources || []) {
      //   // ✅ FIX: Get the correct parent department type
      //   const selectedParent = parentDepartments.find(
      //     (d) => String(d.id) === String(r.departmentParentId)
      //   );

      //   const correctDepartmentType = selectedParent
      //     ? selectedParent.department_type
      //     : r.departmentType || null;

      for (const r of modalFormData.resources || []) {
        // ✅ CRITICAL FIX: Verify parent department exists
        const selectedParent = parentDepartments.find(
          (d) => String(d.id) === String(r.departmentParentId)
        );

        if (!selectedParent) {
          console.error(
            "❌ ERROR: Cannot find parent department for modal resource:",
            {
              resourceName: r.resourceName,
              departmentParentId: r.departmentParentId,
            }
          );
          continue;
        }

        const correctDepartmentType = selectedParent.department_type; // ✅ Always use parent's type

        console.log("🔍 Modal save resource debug:", {
          resourceName: r.resourceName,
          departmentParentId: r.departmentParentId,
          selectedParent: selectedParent,
          correctDepartmentType: correctDepartmentType,
          subDepartment: r.department,
        });

        const resourcePayload = {
          project_id: modalFormData.id,
          client_id: payload.clientId,
          emp_id: r.empId,
          department_type: correctDepartmentType, // ✅ Use the correct type
          department: r.department || null,
          department_parent_id: r.departmentParentId || null, // ✅ Make sure this is included
          start_date: r.startDate || null,
          end_date: r.endDate || null,
          allocation: r.allocation || null,
          allocation_type: r.allocationType || null,
          billing_rate:
            r.billingRate === "" || r.billingRate === null
              ? null
              : Number(r.billingRate),
          billing_role: r.billingRole || null,
          hours_spent_allocated:
            r.hours === "" || r.hours === null
              ? 0
              : Number(String(r.hours).replace(/[^0-9.]/g, "")),
          is_team_head: toBool(r.isTeamHead) ? 1 : 0,
          department_head: r.departmentHead || "",
        };

        await axios.post(`${API_URL}/resources`, resourcePayload);
      }

      await fetchProjects();
      const updatedProject = { ...payload, resources: modalFormData.resources };
      setViewingProject(updatedProject);
      setIsModalEditing(false);
      setEditFocusEmpId(null);
      alert("Project updated successfully!");
    } catch (err) {
      console.error("Error updating project from modal:", err);
      alert("Failed to update project. See console for details.");
    }
  };

  const closeViewModal = () => {
    setViewingProject(null);
    setIsModalEditing(false);
    setModalFormData({});
    setResourceToAdd("");
    setEditFocusEmpId(null);
  };

  const handleAddResourceToModal = () => {
    if (!resourceToAdd) {
      alert("Please select a resource to add.");
      return;
    }
    const resourceObject = availableResources.find(
      (r) => String(r.id) === String(resourceToAdd)
    );
    if (
      modalFormData.resources &&
      modalFormData.resources.some(
        (r) => String(r.empId) === String(resourceObject.id)
      )
    ) {
      alert(`${resourceObject.name} is already on this project.`);
      return;
    }
    const newMember = {
      ...initialResourceSubForm,
      empId: resourceObject.id,
      resourceName: resourceObject.name,
    };
    const updatedResources = modalFormData.resources
      ? [...modalFormData.resources, newMember]
      : [newMember];
    setModalFormData((prev) => ({ ...prev, resources: updatedResources }));
    setResourceToAdd("");
  };

  const handleRemoveResourceFromModal = (empIdToRemove) => {
    const updated = (modalFormData.resources || []).filter(
      (r) => String(r.empId) !== String(empIdToRemove)
    );
    setModalFormData((prev) => ({ ...prev, resources: updated }));
  };

  // Team table row -> open editor & focus the card
  const handleEditFromTeamTable = async (empId) => {
    await startTeamEditing();
    setEditFocusEmpId(empId);
  };

  // ---------- extracted Team modal (small) ----------
  const openTeamModal = (project) => {
    const normalized = (project.resources || []).map(mapResourceFromApi);
    setTeamModalProject(project);
    setTeamModalTeam(normalized);
    setIsTeamModalOpen(true);
  };
  const closeTeamModal = () => {
    setIsTeamModalOpen(false);
    setTeamModalProject(null);
    setTeamModalTeam([]);
  };

  // Shared persistence for removals (used by both places)
  const persistResourcesForProject = async (
    projectId,
    clientId,
    nextResources = []
  ) => {
    await axios.delete(`${API_URL}/projects/${projectId}/resources`);
    for (const r of nextResources) {
      const payload = {
        project_id: projectId,
        client_id: clientId,
        emp_id: r.empId,
        department_type: r.departmentType || null,
        department: r.department || null,
        start_date: r.startDate || null,
        end_date: r.endDate || null,
        allocation: r.allocation || null,
        allocation_type: r.allocationType || null,
        billing_rate:
          r.billingRate === "" || r.billingRate == null
            ? null
            : Number(r.billingRate),
        billing_role: r.billingRole || null,
        hours_spent_allocated:
          r.hours === "" || r.hours == null
            ? 0
            : Number(String(r.hours).replace(/[^0-9.]/g, "")),
        is_team_head: toBool(r.isTeamHead) ? 1 : 0,
        department_head: r.departmentHead || "",
      };
      await axios.post(`${API_URL}/resources`, payload);
    }
  };

  const removeMemberFromProject = async (
    projectId,
    clientId,
    empIdToRemove
  ) => {
    if (!projectId) return;
    const current = await fetchProjectResources(projectId);
    const next = current.filter(
      (r) => String(r.empId) !== String(empIdToRemove)
    );

    const headCheck = validateHeads(next);
    if (!headCheck.valid) {
      alert(`Cannot remove.\n${headCheck.error}`);
      return;
    }

    try {
      await persistResourcesForProject(projectId, clientId, next);
      await fetchProjects();
      // reflect in whichever view is open
      if (viewingProject?.id === projectId) setTeamRows(next);
      if (teamModalProject?.id === projectId) setTeamModalTeam(next);
      alert("Member removed.");
    } catch (e) {
      console.error("Failed to remove member:", e);
      alert("Failed to remove member. Try again.");
    }
  };

  const handleTeamModalEdit = (member) => {
    // Jump user into full editor’s Team tab focusing that member
    closeTeamModal();
    setViewingProject(teamModalProject);
    setTimeout(async () => {
      await handleStartModalEdit();
      setActiveModalTab("team");
      setEditFocusEmpId(member.empId);
    }, 0);
  };

  const handleTeamModalRemove = async (empId) => {
    if (!teamModalProject?.id) return;
    await removeMemberFromProject(
      teamModalProject.id,
      teamModalProject.clientId,
      empId
    );
  };

  // ---------- render ----------
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        Loading projects...
      </div>
    );
  }

  // const teamHeader = (() => {
  //   if (!viewingProject) return {};
  //   const clientObj =
  //     clients.find((c) => String(c.id) === String(viewingProject.clientId)) ||
  //     clients.find(
  //       (c) => String(c.name) === String(viewingProject.clientName)
  //     ) ||
  //     {};
  //   const clientCode =
  //     clientObj.code ||
  //     clientObj.clientCode ||
  //     clientObj.Client_code ||
  //     clientObj.Code ||
  //     "—";
  //   const clientManager =
  //     viewingProject.clientManager ||
  //     viewingProject.client_manager ||
  //     clientObj.manager ||
  //     clientObj.Client_manager ||
  //     "—";
  //   return {
  //     clientManager,
  //     projectManagers: Array.isArray(viewingProject.projectManagers)
  //       ? viewingProject.projectManagers.join(", ")
  //       : viewingProject.projectManagers || "—",
  //     status: viewingProject.status || "—",
  //     startDate: viewingProject.startDate || "—",
  //     clientName: viewingProject.clientName || clientObj.name || "—",
  //     clientCode,
  //   };
  // })();

  const teamHeader = (() => {
    if (!viewingProject) return {};
    const clientObj =
      clients.find((c) => String(c.id) === String(viewingProject.clientId)) ||
      clients.find(
        (c) => String(c.name) === String(viewingProject.clientName)
      ) ||
      {};
    const clientCode =
      clientObj.code ||
      clientObj.clientCode ||
      clientObj.Client_code ||
      clientObj.Code ||
      "—";
    const clientManager =
      viewingProject.clientManager ||
      viewingProject.client_manager ||
      clientObj.manager ||
      clientObj.Client_manager ||
      "—";
    return {
      clientManager,
      projectManagers: Array.isArray(viewingProject.projectManagers)
        ? viewingProject.projectManagers.join(", ")
        : viewingProject.projectManagers || "—",
      status: viewingProject.status || "—",
      startDate: viewingProject.startDate || "—",
      clientName: clientObj.name || viewingProject.clientName || "—", // ✅ Prioritize client record name
      clientCode,
    };
  })();

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      {/* <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">All Projects</h2>
        <button
          onClick={showProjectForm ? closeForm : handleAddProject}
          className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-indigo-700 transition"
        >
          {showProjectForm ? (
            "Hide Form"
          ) : (
            <>
              <span className="mr-1 text-lg">+</span> Add New Project
            </>
          )}
        </button>
      </div> */}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">All Projects</h2>
        {!showProjectForm && (
          <button
            onClick={handleAddProject}
            className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-indigo-700 transition"
          >
            <span className="mr-1 text-lg">+</span> Add New Project
          </button>
        )}
      </div>

      {!showProjectForm &&
        (projects.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            No projects found. Add your first project!
          </div>
        ) : (
          <table className="min-w-full rounded-lg shadow overflow-hidden">
            <thead className="bg-indigo-100">
              <tr className="text-indigo-700 text-left">
                <th className="py-3 px-4 font-medium rounded-tl-lg">
                  Project Name
                </th>
                <th className="py-3 px-4 font-medium">Client Name</th>
                <th className="py-3 px-4 font-medium">Start Date</th>
                <th className="py-3 px-4 font-medium">End Date</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium rounded-tr-lg">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p, idx) => (
                <tr
                  key={p.id || idx}
                  className={`transition-colors duration-300 ease-in-out ${
                    p.status === "Cancelled"
                      ? "bg-red-50 text-gray-500 line-through hover:bg-red-100"
                      : idx % 2 === 0
                      ? "bg-white hover:bg-indigo-50"
                      : "bg-indigo-50 hover:bg-indigo-100"
                  }`}
                >
                  <td className="py-3 px-4">
                    <button
                      onClick={() => setViewingProject(p)}
                      className="text-indigo-600 font-semibold hover:underline disabled:text-gray-500 disabled:no-underline"
                      disabled={p.status === "Cancelled"}
                    >
                      {p.name}
                    </button>
                    {p.resources && p.resources.length > 0 && (
                      <div className="text-xs text-gray-500 mt-1 flex items-center">
                        <button
                          onClick={() => openTeamModal(p)}
                          className="font-medium text-blue-600 hover:underline disabled:text-gray-500 disabled:no-underline"
                          disabled={p.status === "Cancelled"}
                          title="Open Team Allocation popup"
                        >
                          Team ({p.resources.length})
                        </button>
                        <span className="ml-1">
                          :{" "}
                          {p.resources
                            .map((res) => res.resourceName)
                            .join(", ")}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-4">{p.clientName || "—"}</td>
                  <td className="py-2 px-4">{p.startDate || "—"}</td>
                  <td className="py-2 px-4">{p.endDate || "—"}</td>
                  <td className="py-2 px-4">
                    {p.status ? (
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          statusColors[p.status] || "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {p.status}
                      </span>
                    ) : (
                      <span className="text-gray-400 text-base">—</span>
                    )}
                  </td>
                  <td className="py-2 px-4 space-x-2">
                    <button
                      onClick={() => handleEditProject(idx)}
                      className="text-indigo-600 font-semibold hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProject(p.id)}
                      className="text-red-600 font-semibold hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}

      {showProjectForm && (
        <section
          ref={projectFormRef}
          className="mt-8 bg-white rounded-xl shadow-lg p-8 animate-fadeInDown origin-top"
        >
          <h3 className="text-2xl font-semibold mb-6 border-b pb-4 text-indigo-900">
            {editingProjectIndex > -1 ? "Edit Project" : "Add New Project"}
          </h3>

          <form onSubmit={handleProjectSubmit}>
            {/* Main Project Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              {/* <div>
                <label className="block font-medium mb-1">Client Name</label>
                <select
                  name="clientId"
                  value={projectForm.clientId}
                  onChange={handleProjectInput}
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                  required
                >
                  <option value="">Select a client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div> */}

              <div>
                <label className="block font-medium mb-1">Client Name</label>
                <select
                  name="clientId"
                  value={projectForm.clientId}
                  onChange={handleProjectInput}
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                  required
                >
                  <option value="">Select a client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name} - {client.code}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Project Name</label>
                <input
                  type="text"
                  name="name"
                  value={projectForm.name}
                  onChange={handleProjectInput}
                  required
                  placeholder="Enter project name"
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={projectForm.startDate}
                  onChange={handleProjectInput}
                  required
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={projectForm.endDate}
                  onChange={handleProjectInput}
                  required
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div>

              {/* <div>
                <label className="block font-medium mb-1">Business Hours</label>
                <input
                  type="text"
                  name="businessHours"
                  value={projectForm.businessHours}
                  onChange={handleProjectInput}
                  placeholder="e.g., 9am - 5pm IST"
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div> */}

              <div>
                <label className="block font-medium mb-1">Business Hours</label>
                <select
                  name="businessHours"
                  value={projectForm.businessHours}
                  onChange={handleProjectInput}
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                  required
                >
                  <option value="">Select Business Hours</option>
                  <option value="9am - 5pm">9am - 5pm</option>
                  <option value="10am - 7pm">10am - 7pm</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block font-medium mb-1">Working Days</label>
                <div className="flex items-center flex-wrap gap-2 mt-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleWorkingDay(day)}
                        className={`px-3 py-1.5 text-sm font-semibold rounded-full border-2 transition-all duration-200 ${
                          (projectForm.workingDays || []).includes(day)
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-gray-600 border-gray-300 hover:border-indigo-500"
                        }`}
                      >
                        {day}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* <div>
                <label className="block font-medium mb-1">
                  Project Manager(s)
                </label>
                <Select
                  isMulti
                  name="projectManagers"
                  options={managerOptions}
                  className="basic-multi-select"
                  classNamePrefix="select"
                  placeholder="Select project managers..."
                  value={managerOptions.filter((opt) =>
                    (projectForm.projectManagers || []).includes(opt.value)
                  )}
                  onChange={(selected) =>
                    setProjectForm((f) => ({
                      ...f,
                      projectManagers: selected
                        ? selected.map((s) => s.value)
                        : [],
                    }))
                  }
                />
              </div> */}
              <div>
                <label className="block font-medium mb-1">
                  Project Manager(s)
                </label>
                <Select
                  isMulti
                  name="projectManagers"
                  options={managerOptions}
                  className="basic-multi-select"
                  classNamePrefix="select"
                  placeholder="Select project managers..."
                  value={managerOptions.filter((opt) =>
                    (projectForm.projectManagers || []).includes(
                      String(opt.value)
                    )
                  )}
                  onChange={(selected) =>
                    setProjectForm((f) => ({
                      ...f,
                      projectManagers: selected
                        ? selected.map((s) => String(s.value))
                        : [],
                    }))
                  }
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-medium mb-1">
                  Project Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={projectForm.description || ""}
                  onChange={handleProjectInput}
                  placeholder="Add any notes"
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-medium mb-1">Status</label>
                <select
                  name="status"
                  value={projectForm.status}
                  onChange={handleProjectInput}
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                  required
                >
                  <option value="">Select status</option>
                  {Object.keys(statusColors).map((status) =>
                    status ? (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ) : null
                  )}
                </select>
              </div>
            </div>

            {/* Resource Details Section */}
            <div className="border-t border-gray-200 pt-6 mt-6">
              <h4 className="text-md font-semibold mb-4 text-indigo-700">
                Resource Details
              </h4>

              {/* Grouped preview by DeptType → Sub-Department (shows Head in Edit Project view) */}
              {projectForm.resources?.length > 0 && (
                <div className="mb-4 space-y-3">
                  {groupedResources.map((g) => {
                    const items = [...g.items].sort(
                      (a, b) =>
                        Number(toBool(b.isTeamHead)) -
                        Number(toBool(a.isTeamHead))
                    ); // head first
                    const head = items.find((r) => toBool(r.isTeamHead));
                    return (
                      <div
                        key={g.key}
                        className="rounded-lg border overflow-hidden"
                      >
                        <div className="bg-indigo-100 text-indigo-800 font-semibold px-3 py-2 flex items-center justify-between">
                          <span>
                            {g.items[0]?.departmentParentName || g.deptType} •{" "}
                            {g.department}
                          </span>
                          <span className="text-xs text-indigo-900">
                            Head: {head ? head.resourceName : "—"}
                          </span>
                        </div>
                        <ul className="divide-y">
                          {items.map((res) => (
                            <li
                              key={`${res.empId}-${res.__idx}`}
                              className="flex items-center justify-between px-3 py-2 bg-white"
                            >
                              <div>
                                <div className="font-medium text-gray-800 text-sm">
                                  {res.resourceName}
                                  {toBool(res.isTeamHead) ? (
                                    <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                                      Head
                                    </span>
                                  ) : null}
                                </div>
                                <div className="text-xs text-gray-600">
                                  Alloc: {res.allocation || "—"} (
                                  {res.allocationType || "—"}) • Rate:{" "}
                                  {res.billingRate || "—"} • Hours:{" "}
                                  {res.hours || "—"} • {res.startDate || "—"} →{" "}
                                  {res.endDate || "—"}
                                </div>
                              </div>
                              <div className="space-x-2">
                                <button
                                  type="button"
                                  onClick={() => editResource(res.__idx)}
                                  className="text-blue-600 hover:text-blue-800 font-semibold text-sm"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeResource(res.__idx)}
                                  className="text-red-500 hover:text-red-700 font-semibold text-sm"
                                >
                                  Remove
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Entry fields */}
              <div className="p-4 border border-dashed border-gray-300 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-sm mb-1">
                      Department Name
                    </label>
                    <select
                      name="departmentType"
                      value={resourceSubForm.departmentParentId || ""}
                      onChange={handleResourceInput}
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                    >
                      <option value="">Select department</option>
                      {parentDepartments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.department_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* <div>
                    <label className="block font-medium text-sm mb-1">
                      Sub Department
                    </label>
                    <select
                      name="departmentSelect"
                      value={selectedDepartmentId}
                      onChange={handleResourceInput}
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                    >
                      <option value="">Select a sub department</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.department_name}
                        </option>
                      ))}
                    </select>
                  </div> */}
                  <div>
                    <label className="block font-medium text-sm mb-1">
                      Sub Department
                    </label>
                    <select
                      name="departmentSelect"
                      value={selectedDepartmentId}
                      onChange={handleResourceInput}
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                      disabled={!resourceSubForm.departmentType}
                    >
                      <option value="">Select a sub department</option>
                      {subDeptOptions.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.department_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label className="block font-medium text-sm mb-1">
                      Resource
                    </label>
                    <select
                      name="empId"
                      value={resourceSubForm.empId}
                      onChange={handleResourceInput}
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                    >
                      <option value="">Select a resource</option>
                      {availableResources.map((res) => (
                        <option key={res.id} value={res.id}>
                          {res.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-medium text-sm mb-1">
                      Resource Department (auto)
                    </label>
                    <input
                      type="text"
                      name="department"
                      value={resourceSubForm.department}
                      onChange={handleResourceInput}
                      placeholder="Auto-filled from Sub Department"
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                      readOnly
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label className="block font-medium text-sm mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={resourceSubForm.startDate}
                      onChange={handleResourceInput}
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-sm mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={resourceSubForm.endDate}
                      onChange={handleResourceInput}
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-sm mb-1">
                      Allocation
                    </label>
                    <input
                      type="text"
                      name="allocation"
                      value={resourceSubForm.allocation}
                      onChange={handleResourceInput}
                      placeholder="e.g., 50% or Full-time"
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label className="block font-medium text-sm mb-1">
                      Allocation Type
                    </label>
                    <select
                      name="allocationType"
                      value={resourceSubForm.allocationType}
                      onChange={handleResourceInput}
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                    >
                      <option>Billable</option>
                      <option>Non-Billable</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium text-sm mb-1">
                      Billing Rate
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="billingRate"
                      value={resourceSubForm.billingRate}
                      onChange={handleResourceInput}
                      placeholder="e.g., 1200.00"
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-sm mb-1">
                      Hours
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="hours"
                      value={resourceSubForm.hours}
                      onChange={handleResourceInput}
                      placeholder="e.g., 10"
                      className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-5">
                  <label className="font-medium text-sm">Team Head</label>
                  <input
                    type="checkbox"
                    name="isTeamHead"
                    checked={toBool(resourceSubForm.isTeamHead)}
                    onChange={handleResourceInput}
                    className="h-5 w-5"
                    title="Only one team head per sub-department"
                  />
                </div>

                <div className="text-right mt-4">
                  <button
                    type="button"
                    onClick={saveResource}
                    className="px-6 py-2 bg-indigo-100 text-indigo-700 rounded-md font-semibold hover:bg-indigo-200"
                  >
                    {editingResourceIndex !== null
                      ? "Update Resource"
                      : "+ Add Resource"}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end items-center space-x-3 pt-6 border-t mt-6">
              <button
                type="button"
                onClick={closeForm}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md font-semibold hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-8 py-2 bg-indigo-700 text-white rounded-md font-semibold hover:bg-indigo-800"
              >
                {editingProjectIndex > -1 ? "Update Project" : "Save Project"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Project View/Edit Modal (FULL SCREEN) */}
      {viewingProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
          <div className="fixed inset-0 bg-white p-6 md:p-8 overflow-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b pb-4 mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                Project Summary
              </h3>
              <div className="flex items-center gap-3">
                {/* Tabs */}
                <div className="hidden sm:flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setActiveModalTab("overview")}
                    className={`px-4 py-1 rounded-md text-sm font-semibold ${
                      activeModalTab === "overview"
                        ? "bg-white shadow"
                        : "text-gray-600"
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveModalTab("team")}
                    className={`px-4 py-1 rounded-md text-sm font-semibold ${
                      activeModalTab === "team"
                        ? "bg-white shadow"
                        : "text-gray-600"
                    }`}
                  >
                    Team
                  </button>

                   {/* ✅ TASK Tab Button */}
                  <button
                    onClick={() => setActiveModalTab("task")}
                    className={`px-4 py-1 rounded-md text-sm font-semibold ${
                      activeModalTab === "task"
                        ? "bg-white shadow"
                        : "text-gray-600"
                    }`}
                  >
                    TASK
                  </button>
                  <button
                    onClick={() => setActiveModalTab("settings")}
                    className={`px-4 py-1 rounded-md text-sm font-semibold ${
                      activeModalTab === "settings"
                        ? "bg-white shadow"
                        : "text-gray-600"
                    }`}
                  >
                    Settings
                  </button>

                </div>

                {!isModalEditing && (
                  <button
                    onClick={handleStartModalEdit}
                    className="bg-indigo-600 text-white px-4 py-1 rounded-md font-semibold text-sm hover:bg-indigo-700 transition"
                  >
                    Edit
                  </button>
                )}
                <button
                  onClick={closeViewModal}
                  className="text-gray-500 hover:text-gray-800 text-2xl"
                  title="Close"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* CONTENT */}
            {activeModalTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg border">
                    <p className="text-xs text-gray-500">Client</p>
                    <p className="font-semibold">{teamHeader.clientName}</p>
                    <p className="text-xs text-gray-400">
                      {teamHeader.clientCode}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <p className="text-xs text-gray-500">Managers</p>
                    <p className="font-semibold">
                      {teamHeader.projectManagers}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <p className="text-xs text-gray-500">Status</p>
                    <p className="font-semibold">{teamHeader.status}</p>
                  </div>
                </div>

                <div className="rounded-lg border">
                  <div className="px-4 py-3 font-semibold bg-gray-50">
                    Team Snapshot
                  </div>
                  <div className="divide-y">
                    {loadingModalResources ? (
                      <div className="p-4">Loading team…</div>
                    ) : (modalResources || []).length > 0 ? (
                      modalResources.map((r, i) => {
                        // ✅ FIX: Get employee name properly
                        const employee = availableResources.find(
                          (emp) => String(emp.id) === String(r.empId)
                        );
                        const displayName =
                          employee?.name || r.resourceName || "Unknown";

                        return (
                          <div key={r.empId || i} className="p-3">
                            <p className="font-medium text-gray-800">
                              {displayName}{" "}
                              {toBool(r.isTeamHead) && (
                                <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                                  Head
                                </span>
                              )}
                            </p>
                            {/* <p className="text-xs text-gray-500">
                              {r.departmentType || "—"} • {r.department || "—"}{" "}
                              • {r.startDate || "—"} → {r.endDate || "—"}
                            </p> */}
                            {/* <p className="text-xs text-gray-500">
                              {r.departmentParentName ||
                                r.departmentType ||
                                "—"}{" "}
                              • {r.department || "—"} • {r.startDate || "—"} →{" "}
                              {r.endDate || "—"}
                            </p> */}

                            <p className="text-xs text-gray-500">
                              {r.departmentParentName ||
                                r.departmentType ||
                                r.department_parent_name ||
                                "—"}{" "}
                              • {r.department || "—"} • {r.startDate || "—"} →{" "}
                              {r.endDate || "—"}
                            </p>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-4 text-sm text-gray-500">
                        No resources currently assigned.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeModalTab === "team" && (
              <div className="space-y-4">
                {!isModalEditing ? (
                  // >>> Reused table inside full-screen modal (this fixes your screenshot)
                  <div className="rounded-lg border overflow-hidden">
                    {loadingTeamRows ? (
                      <div className="p-4">Loading…</div>
                    ) : (
                      <TeamTable
                        project={viewingProject}
                        team={teamRows}
                        employees={availableResources} // ✅ Pass employees
                        clients={clients} // ✅ Pass clients
                        onEdit={(member) =>
                          handleEditFromTeamTable(member.empId)
                        }
                        onRemove={(empId) =>
                          removeMemberFromProject(
                            viewingProject.id,
                            viewingProject.clientId,
                            empId
                          )
                        }
                      />
                    )}
                  </div>
                ) : (
                  // Editor: cards mapped correctly (unchanged)
                  <>
                    <div className="rounded-lg border divide-y">
                      {(modalFormData.resources || []).length > 0 ? (
                        (modalFormData.resources || []).map(
                          (resource, index) => (
                            <div
                              key={resource.empId || index}
                              ref={(el) =>
                                el &&
                                resourceCardRefs.current.set(resource.empId, el)
                              }
                              className="p-4"
                            >
                              <p className="font-medium text-gray-800">
                                {resource.resourceName || "New Member"}
                              </p>
                              <p className="text-xs text-gray-500 mb-3">
                                {resource.departmentType || "—"} •{" "}
                                {resource.department || "—"}
                              </p>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                <div>
                                  <label className="block font-medium text-xs mb-1">
                                    Department Name
                                  </label>
                                  <select
                                    name="departmentType"
                                    value={resource.departmentParentId || ""}
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                  >
                                    <option value="">Select department</option>
                                    {parentDepartments.map((d) => (
                                      <option key={d.id} value={d.id}>
                                        {d.department_name}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label className="block font-medium text-xs mb-1">
                                    Sub Department
                                  </label>
                                  <select
                                    name="departmentSelect"
                                    value={deptIdByName(resource.department)}
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                    disabled={!resource.departmentParentId}
                                  >
                                    <option value="">
                                      {resource.departmentParentId
                                        ? "Select a sub department"
                                        : "Select parent department first"}
                                    </option>
                                    {resource.departmentParentId &&
                                      departments
                                        .filter((d) => {
                                          return (
                                            d.parent_id &&
                                            String(d.parent_id) ===
                                              String(
                                                resource.departmentParentId
                                              )
                                          );
                                        })
                                        .map((d) => (
                                          <option key={d.id} value={d.id}>
                                            {d.department_name}
                                          </option>
                                        ))}
                                  </select>
                                </div>

                                <div>
                                  <label className="block font-medium text-xs mb-1">
                                    Resource
                                  </label>
                                  <select
                                    name="empId"
                                    value={resource.empId || ""}
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                  >
                                    <option value="">Select a resource</option>
                                    {availableResources.map((res) => (
                                      <option key={res.id} value={res.id}>
                                        {res.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mt-3">
                                <div className="md:col-span-1" />
                                <div className="md:col-span-2">
                                  <label className="block font-medium text-xs mb-1">
                                    Resource Department
                                  </label>
                                  <input
                                    type="text"
                                    name="department"
                                    value={resource.department || ""}
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                    readOnly
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mt-3">
                                <div>
                                  <label className="block font-medium text-xs mb-1">
                                    Start Date
                                  </label>
                                  <input
                                    type="date"
                                    name="startDate"
                                    value={resource.startDate || ""}
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                  />
                                </div>
                                <div>
                                  <label className="block font-medium text-xs mb-1">
                                    End Date
                                  </label>
                                  <input
                                    type="date"
                                    name="endDate"
                                    value={resource.endDate || ""}
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                  />
                                </div>
                                <div>
                                  <label className="block font-medium text-xs mb-1">
                                    Allocation
                                  </label>
                                  <input
                                    type="text"
                                    name="allocation"
                                    value={resource.allocation || ""}
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mt-3">
                                <div>
                                  <label className="block font-medium text-xs mb-1">
                                    Allocation Type
                                  </label>
                                  <select
                                    name="allocationType"
                                    value={
                                      resource.allocationType || "Billable"
                                    }
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                  >
                                    <option>Billable</option>
                                    <option>Non-Billable</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block font-medium text-xs mb-1">
                                    Billing Rate
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    name="billingRate"
                                    value={resource.billingRate ?? ""}
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                  />
                                </div>

                                <div>
                                  <label className="block font-medium text-xs mb-1">
                                    Hours
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    name="hours"
                                    value={resource.hours ?? ""}
                                    onChange={(e) =>
                                      handleModalResourceInputChange(index, e)
                                    }
                                    className="border border-gray-300 rounded-md px-2 py-1 w-full"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pt-4">
                                <input
                                  type="checkbox"
                                  name="isTeamHead"
                                  checked={toBool(resource.isTeamHead)}
                                  onChange={(e) =>
                                    handleModalResourceInputChange(index, e)
                                  }
                                  className="h-4 w-4"
                                />
                                <span className="text-xs font-medium">
                                  Team Head
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveResourceFromModal(
                                      resource.empId
                                    )
                                  }
                                  className="ml-auto text-red-600 text-sm font-semibold"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          )
                        )
                      ) : (
                        <div className="p-4 text-sm text-gray-500">
                          No resources currently assigned.
                        </div>
                      )}
                    </div>

                    <div className="p-3 border-dashed border-2 border-gray-300 rounded-lg mt-4">
                      <label className="block text-sm font-medium text-gray-700">
                        Add New Resource
                      </label>
                      <div className="flex items-center space-x-2 mt-1">
                        <select
                          value={resourceToAdd}
                          onChange={(e) => setResourceToAdd(e.target.value)}
                          className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm"
                        >
                          <option value="">Select a resource...</option>
                          {availableResources
                            .filter(
                              (res) =>
                                !(modalFormData.resources || []).some(
                                  (assigned) =>
                                    String(assigned.empId) === String(res.id)
                                )
                            )
                            .map((res) => (
                              <option key={res.id} value={res.id}>
                                {res.name}
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          onClick={handleAddResourceToModal}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-md font-semibold text-sm whitespace-nowrap"
                        >
                          + Add
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end items-center space-x-3 pt-6">
                      <button
                        type="button"
                        onClick={handleCancelModalEdit}
                        className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md font-semibold hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleModalSave}
                        className="px-8 py-2 bg-indigo-700 text-white rounded-md font-semibold hover:bg-indigo-800"
                      >
                        Save Changes
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
            {/* ✅ TASK Content Section */}
            {activeModalTab === "task" && viewingProject && (
              <div className="space-y-4">
                <ProjectTasks
                  projectId={viewingProject.id}
                  projectManagers={viewingProject.projectManagers}
                  employees={availableResources}
                  teamResources={modalResources}
                  onSaved={() => {
                    console.log("Tasks section data updated.");
                  }}
                />
              </div>
            )}

            {activeModalTab === "settings" && viewingProject && (
              <div className="space-y-4">
                <TimesheetSettings
                  projectId={viewingProject.id}
                  projectName={viewingProject.name}
                  projectManagers={viewingProject.projectManagers}
                  employees={availableResources}
                  onSaved={() => {
                    // keeping as-is for your custom refresh/toast
                    console.log(
                      "Settings saved for project:",
                      viewingProject.id
                    );
                  }}
                />

                {!isModalEditing && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={closeViewModal}
                      className="mt-4 px-8 py-2 bg-red-600 text-white rounded-md font-semibold hover:bg-red-700"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Team Allocation Modal (Extracted Component) */}
      <TeamModal
        isOpen={isTeamModalOpen}
        onClose={closeTeamModal}
        project={teamModalProject}
        team={teamModalTeam}
        onEdit={handleTeamModalEdit}
        onRemove={handleTeamModalRemove}
      />
    </div>
  );
}
