from flask import Flask, request, render_template, jsonify
import os
from werkzeug.utils import secure_filename
import fitz  # PyMuPDF
import docx
import google.generativeai as genai
import json
import re
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max upload
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Configure Gemini API
genai.configure(api_key="AIzaSyB2YY28Cw8Av-aS9isPQuww3SMwXZVSxLo")

def extract_text_from_pdf(file_path):
    doc = fitz.open(file_path)
    return "\n".join([page.get_text() for page in doc])

def extract_text_from_docx(file_path):
    doc = docx.Document(file_path)
    return "\n".join([para.text for para in doc.paragraphs])

# Enhanced parse_resume_with_gemini function to get comprehensive data
def parse_resume_with_gemini(text):
    prompt = f"""
    Extract comprehensive structured information from this resume. Your response MUST be a valid, parseable JSON object, and NOTHING ELSE.
    Do not include any markdown formatting, explanations, or code block markers.
    Do not start with ```json or end with ```.
    
    The JSON should include these keys:
    - "Full Name"
    - "Email"
    - "Phone Number" 
    - "LinkedIn"
    - "Location" (city, state/province, country)
    - "Title" (current or most recent professional title/role)
    - "Skills" (as an array of objects with keys: "name", "level" (0-100 numeric value), "category" (e.g., "Technical", "Soft Skills", etc.))
    - "Education" (as an array of objects with keys: "Degree", "Institution", "Year", "GPA" (if available), "Achievements")
    - "Work Experience" (as an array of objects with keys: "company", "role", "duration", "location", "description", "skills" (array of relevant skills used), "achievements" (array))
    - "Projects" (as an array of objects with keys: "name", "description", "tech_used" (array), "url" (if available))
    - "Certifications" (as an array of objects with keys: "name", "issuer", "date", "expires" (if applicable))
    - "Languages" (as an array of objects with keys: "name", "proficiency")
    - "Career Progression" (as an object with keys: "progression_data" (array of objects with "date" and "level" keys representing career growth), "current_level", "industry_avg")
    - "Job Matches" (an array of 3-5 job roles the person would be suited for, each with keys: "title", "company", "match" (0-100 score), "skills_matched" (array))
    - "Relevant Job Match Links" (array of EXACTLY 3 job links that would be good fits based on the resume. Each link MUST have these exact keys: "title", "url", "description". Make these realistic job postings with proper URLs to job sites like LinkedIn, Indeed, or Glassdoor.)
    - "Courses for Improvement" (array of EXACTLY 3 online course recommendations to help the person improve their current skills or learn complementary ones. the url should be perfectly working and available .Each with keys: "title", "url", "platform", "description", "skill_area")
    - "Profile Score" (a ATS score from 0-100 based on resume completeness, skills relevance, and experience quality)
    
    For "Relevant Job Match Links", you MUST create 3 specific job links with detailed titles, realistic URLs, and descriptions tailored to the person's skills and experience.
    Each link needs all three fields: title, url, and description.
    
    For "Courses for Improvement", create 3 specific online course recommendations with title, URL (use actual course URLs from platforms like Coursera, Udemy, edX, etc.), platform name, description, and the skill area it helps improve.
    
    If information is not found, use null or empty arrays instead of omitting the keys. Make logical inferences about missing information when reasonable.
    
    Resume Text:
    {text}
    """

    model = genai.GenerativeModel('models/gemini-1.5-flash')
    response = model.generate_content(prompt)
    # Strip any leading/trailing whitespace that might affect JSON parsing
    return response.text.strip()

def extract_json_from_text(text):
    """Extract JSON from text that might contain markdown or other formatting"""
    # Try to find JSON within code blocks first
    code_block_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', text)
    if code_block_match:
        potential_json = code_block_match.group(1).strip()
        try:
            return json.loads(potential_json)
        except:
            pass
    
    # If that fails, try to find content that looks like JSON (between curly braces)
    json_match = re.search(r'({[\s\S]*})', text)
    if json_match:
        potential_json = json_match.group(1).strip()
        try:
            return json.loads(potential_json)
        except:
            pass
            
    # Create a default structure if parsing fails
    return {
        "Full Name": None,
        "Email": None,
        "Phone Number": None,
        "LinkedIn": None,
        "Location": None,
        "Title": None,
        "Skills": [],
        "Education": [],
        "Work Experience": [],
        "Projects": [],
        "Certifications": [],
        "Languages": [],
        "Career Progression": {
            "progression_data": [],
            "current_level": 0,
            "industry_avg": 0
        },
        "Job Matches": [],
        "Relevant Links": [
            {"title": "Default Career Resource", "url": "https://www.linkedin.com/learning", "description": "Professional development courses"},
            {"title": "Industry News", "url": "https://news.ycombinator.com", "description": "Tech industry news and discussions"},
            {"title": "Job Board", "url": "https://www.indeed.com", "description": "Job search platform"}
        ],
        "Relevant Job Match Links": [
            {"title": "Frontend Developer", "url": "https://www.linkedin.com/jobs/view/frontend-developer", "description": "Job opportunity matching your frontend skills"},
            {"title": "UI/UX Designer", "url": "https://www.indeed.com/job/ui-ux-designer", "description": "Design role that fits your experience"},
            {"title": "Web Developer", "url": "https://www.glassdoor.com/job/web-developer", "description": "Web development position with growth potential"}
        ],
        "Courses for Improvement": [
            {
                "title": "Advanced React Patterns",
                "url": "https://www.udemy.com/course/advanced-react-patterns/",
                "platform": "Udemy",
                "description": "Master advanced React patterns to build scalable and maintainable applications",
                "skill_area": "Frontend Development"
            },
            {
                "title": "Data Structures & Algorithms",
                "url": "https://www.coursera.org/specializations/data-structures-algorithms",
                "platform": "Coursera",
                "description": "Improve problem-solving skills and coding efficiency with this comprehensive algorithms course",
                "skill_area": "Computer Science"
            },
            {
                "title": "UX Design Fundamentals",
                "url": "https://www.edx.org/professional-certificate/user-experience-ux-design",
                "platform": "edX",
                "description": "Learn to create engaging user experiences with industry-standard methodologies",
                "skill_area": "Design"
            }
        ],
        "Profile Score": 65
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/parse-resume', methods=['POST'])
def parse_resume():
    if 'resume' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['resume']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    filename = secure_filename(file.filename)
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(file_path)
    
    try:
        if filename.endswith('.pdf'):
            resume_text = extract_text_from_pdf(file_path)
        elif filename.endswith('.docx'):
            resume_text = extract_text_from_docx(file_path)
        else:
            return jsonify({'error': 'Only PDF or DOCX allowed'}), 400
        
        gemini_response = parse_resume_with_gemini(resume_text)
        cleaned_response = gemini_response.replace('```json', '').replace('```', '').strip()
        try:
            # First try direct JSON parsing
            parsed_json = json.loads(cleaned_response)
            
            # Debug: Print job links and course recommendations from response
            print("Job links from Gemini:", parsed_json.get("Relevant Job Match Links", []))
            print("Course recommendations from Gemini:", parsed_json.get("Courses for Improvement", []))
            
            # Check and fix job links if they exist but are improperly formatted
            job_links = parsed_json.get('Relevant Job Match Links', [])
            if isinstance(job_links, list):
                for job in job_links:
                    if not isinstance(job, dict):
                        continue
                    
                    # Ensure each job link has all required fields
                    if 'title' not in job or not job['title']:
                        job['title'] = "Job Opportunity"
                    
                    if 'url' not in job or not job['url']:
                        job['url'] = "https://www.indeed.com"
                    
                    if 'description' not in job or not job['description']:
                        job['description'] = "Job opportunity matching your skills"
            
            # Check and fix course recommendations if they exist but are improperly formatted
            if 'Courses for Improvement' in parsed_json:
                courses = parsed_json['Courses for Improvement']
                if isinstance(courses, list):
                    # Fix any course links that might be missing required fields
                    for i, course in enumerate(courses):
                        if not isinstance(course, dict):
                            continue
                            
                        # Ensure each course has all required fields
                        if 'title' not in course or not course['title']:
                            course['title'] = f"Recommended Course {i+1}"
                        
                        if 'url' not in course or not course['url']:
                            course['url'] = f"https://www.coursera.org/search?query={course.get('title', 'course').replace(' ', '%20')}"
                        
                        if 'description' not in course or not course['description']:
                            course['description'] = f"Recommended course to improve your skills"
                            
                        if 'platform' not in course or not course['platform']:
                            course['platform'] = "Online Learning"
                            
                        if 'skill_area' not in course or not course['skill_area']:
                            course['skill_area'] = "Professional Development"
            
            # Only add default job links if none exist or the array is empty
            if 'Relevant Job Match Links' not in parsed_json or not parsed_json['Relevant Job Match Links']:
                print("No job links found in API response, adding defaults")
                parsed_json['Relevant Job Match Links'] = [
                    {"title": "Frontend Developer", "url": "https://www.linkedin.com/jobs/view/frontend-developer", "description": "Job opportunity matching your frontend skills"},
                    {"title": "UI/UX Designer", "url": "https://www.indeed.com/job/ui-ux-designer", "description": "Design role that fits your experience"},
                    {"title": "Web Developer", "url": "https://www.glassdoor.com/job/web-developer", "description": "Web development position with growth potential"}
                ]
            
            # Only add default course recommendations if none exist or the array is empty
            if 'Courses for Improvement' not in parsed_json or not parsed_json['Courses for Improvement']:
                print("No course recommendations found in API response, adding defaults")
                parsed_json['Courses for Improvement'] = [
                    {
                        "title": "Advanced React Patterns",
                        "url": "https://www.udemy.com/course/advanced-react-patterns/",
                        "platform": "Udemy",
                        "description": "Master advanced React patterns to build scalable and maintainable applications",
                        "skill_area": "Frontend Development"
                    },
                    {
                        "title": "Data Structures & Algorithms",
                        "url": "https://www.coursera.org/specializations/data-structures-algorithms",
                        "platform": "Coursera",
                        "description": "Improve problem-solving skills and coding efficiency with this comprehensive algorithms course",
                        "skill_area": "Computer Science"
                    },
                    {
                        "title": "UX Design Fundamentals",
                        "url": "https://www.edx.org/professional-certificate/user-experience-ux-design",
                        "platform": "edX",
                        "description": "Learn to create engaging user experiences with industry-standard methodologies",
                        "skill_area": "Design"
                    }
                ]
            
            # Do NOT overwrite if Gemini returns an empty array or partial array
            parsed_json['parsing_successful'] = True
            return jsonify(parsed_json)
        except json.JSONDecodeError as e:
            print(f"JSON parsing error: {e}")
            extracted_json = extract_json_from_text(cleaned_response)
            extracted_json['parsing_successful'] = False
            extracted_json['raw_output'] = gemini_response
            return jsonify(extracted_json)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)

if __name__ == '__main__':
    app.run(debug=True)