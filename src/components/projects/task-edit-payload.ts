export function taskEditPayload(form: {title:string;description:string;assigneeId:string;dueDate:string}, projectAdmin:boolean, creating:boolean) {
  return {title:form.title,description:form.description,dueDate:form.dueDate||null,...(projectAdmin||creating?{assigneeId:form.assigneeId||null}:{})};
}
