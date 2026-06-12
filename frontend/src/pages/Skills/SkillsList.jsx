import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import FormInput from "../../components/forms/FormInput";
import FormSelect from "../../components/forms/FormSelect";
import DataTable from "../../components/tables/DataTable";
import { fetchSkills, addSkill, deleteSkill } from "../../redux/slices/skillSlice";
import { fetchEmployees } from "../../redux/slices/employeeSlice";
import { FaGraduationCap, FaTrash } from "react-icons/fa";

const SkillsList = () => {
  const dispatch = useDispatch();

  const { skills, loading: skillLoading } = useSelector((state) => state.skills);
  const { employees, loading: empLoading } = useSelector((state) => state.employees);

  const [formData, setFormData] = useState({
    employee_id: "",
    skill_name: "",
    proficiency: "Intermediate",
    certification: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchSkills());
    dispatch(fetchEmployees({ limit: 1000 }));
  }, [dispatch]);

  const handleAddSkill = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.employee_id) newErrors.employee_id = "Please select an employee";
    if (!formData.skill_name) newErrors.skill_name = "Skill Name is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(
      addSkill({
        employee_id: parseInt(formData.employee_id),
        skill_name: formData.skill_name,
        proficiency: formData.proficiency,
        certification: formData.certification,
      })
    ).unwrap()
    .then(() => {
      alert("Technical skill logged successfully");
      setFormData({
        employee_id: "",
        skill_name: "",
        proficiency: "Intermediate",
        certification: "",
      });
      dispatch(fetchSkills());
      dispatch(fetchEmployees({ limit: 1000 }));
    })
    .catch((err) => {
      alert("Failed to log skill: " + err);
    });
  };

  const handleDeleteSkill = (id) => {
    if (window.confirm("Remove this technical skill entry?")) {
      dispatch(deleteSkill(id)).unwrap()
      .then(() => {
        alert("Skill entry removed");
        dispatch(fetchSkills());
        dispatch(fetchEmployees({ limit: 1000 }));
      })
      .catch((err) => {
        alert("Failed to remove skill: " + err);
      });
    }
  };

  const employeeOptions = employees.map((emp) => ({
    value: emp.employee_id,
    label: `${emp.first_name} ${emp.last_name} (${emp.employee_code})`,
  }));

  const proficiencyLevels = ["Beginner", "Intermediate", "Expert"];

  const columns = [
    {
      key: "employee_name",
      label: "Employee",
      sortable: true,
      render: (val) => <span className="font-bold text-slate-900 dark:text-slate-100">{val || "Unknown"}</span>,
    },
    {
      key: "skill_name",
      label: "Skill",
      sortable: true,
      render: (val) => (
        <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <FaGraduationCap className="text-slate-400 dark:text-slate-500 shrink-0" size={13} />
          {val}
        </span>
      ),
    },
    {
      key: "proficiency",
      label: "Proficiency",
      sortable: true,
      render: (val) => {
        let levelClass = "bg-blue-50 text-blue-700 border border-blue-200/50 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-800";
        if (val === "Expert") {
          levelClass = "bg-emerald-50 text-emerald-700 border border-emerald-200/50 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800";
        } else if (val === "Beginner") {
          levelClass = "bg-slate-100 text-slate-700 border border-slate-200/50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
        }
        return (
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${levelClass}`}>
            {val}
          </span>
        );
      },
    },
    {
      key: "certification",
      label: "Certification",
      sortable: true,
      render: (val) => <span className="text-slate-500 dark:text-slate-400 font-semibold">{val || "None"}</span>,
    },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => handleDeleteSkill(row.id)}
          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded transition-colors cursor-pointer"
          title="Delete entry"
        >
          <FaTrash size={14} />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Skills Inventory</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Track and index technical proficiencies, skills, and certifications of employees.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Form */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-3 border-b border-slate-100 dark:border-slate-800">
            Log Technical Skill
          </h3>
          <form onSubmit={handleAddSkill} className="space-y-4">
            <FormSelect
              label="Select Employee"
              name="employee_id"
              value={formData.employee_id}
              onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
              options={employeeOptions}
              placeholder="Choose employee..."
              error={errors.employee_id}
              required
            />
            <FormInput
              label="Skill Name"
              name="skill_name"
              value={formData.skill_name}
              onChange={(e) => setFormData({ ...formData, skill_name: e.target.value })}
              placeholder="e.g. React.js, Python, Figma"
              error={errors.skill_name}
              required
            />
            <FormSelect
              label="Proficiency Level"
              name="proficiency"
              value={formData.proficiency}
              onChange={(e) => setFormData({ ...formData, proficiency: e.target.value })}
              options={proficiencyLevels}
              placeholder="Choose level..."
            />
            <FormInput
              label="Certification (Optional)"
              name="certification"
              value={formData.certification}
              onChange={(e) => setFormData({ ...formData, certification: e.target.value })}
              placeholder="e.g. AWS Developer, Google UX"
            />
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold tracking-wide rounded-lg shadow-sm transition duration-200 cursor-pointer mt-2"
            >
              Add to Profile
            </button>
          </form>
        </div>

        {/* Directory */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Technical Skills Audit
          </h3>
          {skillLoading && skills.length === 0 ? (
            <div className="text-center py-4 dark:text-slate-400">Loading technical directory...</div>
          ) : (
            <DataTable
              columns={columns}
              data={skills}
              searchPlaceholder="Search skills database..."
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SkillsList;