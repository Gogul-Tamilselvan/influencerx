const fs = require('fs');
let code = fs.readFileSync('app/actions.ts', 'utf8');

function wrapWithTryCatch(funcName, successMessage) {
  const startStr = `export async function ${funcName}(formData: FormData) {`;
  const startIdx = code.indexOf(startStr);
  if (startIdx === -1) return;
  
  let endIdx = startIdx;
  let braces = 0;
  let started = false;
  
  for (let i = startIdx; i < code.length; i++) {
    if (code[i] === '{') {
      braces++;
      started = true;
    } else if (code[i] === '}') {
      braces--;
    }
    
    if (started && braces === 0) {
      endIdx = i;
      break;
    }
  }
  
  const funcBodyStr = code.substring(startIdx + startStr.length + 1, endIdx); // excludes the outer {}
  
  // Create new body
  // Find where it throws to replace it or just let try catch handle it
  // Wait, if it throws `new Error`, we catch it and set Server Toast instead!
  let newBody = funcBodyStr;
  
  // Remove existing throws to just throw Error so our try block catches it
  // Actually, we don't need to change `throw new Error(...)` because it will be caught by our `catch`.
  
  // Remove existing setServerToast if we added it earlier
  if (successMessage) {
    newBody = newBody.replace(new RegExp(`await setServerToast\\(".*"\\);\\n`, 'g'), '');
  }
  
  // Find the last statements which are usually revalidatePath or redirect.
  // We want to insert the success toast right before them, but it's easier to just put it at the very end.
  // BUT wait, redirect throws an error under the hood in Next.js! So we must set the success toast BEFORE redirect!
  
  const finalCode = `export async function ${funcName}(formData: FormData) {
  try {
${newBody}
  } catch (err: any) {
    if (err.message === 'NEXT_REDIRECT') throw err; // Next.js internal
    await setServerToast(err.message, "error");
  }
}`;

  code = code.substring(0, startIdx) + finalCode + code.substring(endIdx + 1);
}

wrapWithTryCatch("applyToCampaign", "Applied to campaign successfully!");
wrapWithTryCatch("updatePricePerReel", "Rate updated successfully!");
wrapWithTryCatch("updateCreatorSettings", "Profile settings updated.");

fs.writeFileSync('app/actions.ts', code);
console.log("Wrapped with try-catch!");
