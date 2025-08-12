#version 460 core
const int DIFFUSE = 1;
const int REFLECTION = 2;


const int DIFFUSE_REFLECTION = 1;
const int MIRROR_REFLECTION = 2;


out vec4 FragColor;
in vec3 glPosition;

uniform vec3 uLightPosition;

struct SSphere
{
	vec3 Center;
	float Radius;
	int MaterialIdx;
};

struct STriangle
{
	vec3 v1;
	vec3 v2;
	vec3 v3;
	int MaterialIdx;
};

struct SCamera
{
	vec3 Position;
	vec3 View;
	vec3 Up;
	vec3 Side;
	vec2 Scale;
};

struct SRay
{
	vec3 Origin;
	vec3 Direction;
};

struct SMaterial
{
	vec3 Color;
	vec4 LightCoeffs;
	float ReflectionCoef;
	float RefractionCoef;
	int MaterialType;
};

struct SIntersection
{
	float Time;
	vec3 Point;
	vec3 Normal;
	vec3 Color;
	vec4 LightCoeffs;
	float ReflectionCoef;
	float RefractionCoef;
	int MaterialType;
};

struct STracingRay
{
	SRay ray;
	float contribution;
	int depth;
};


STracingRay stack[10];
int stackSize = 0;

bool isEmpty()
{
	return stackSize == 0;
}

void pushRay(STracingRay ray)
{
	stack[stackSize] = ray;
	stackSize = stackSize + 1;
}

STracingRay popRay(){
	if (stackSize < 10)
	{
		stackSize = stackSize - 1;
		return stack[stackSize];
	}
}


const int count_of_spheres = 3;
const int count_of_triangles = 12;
STriangle triangles[count_of_triangles];
SSphere spheres[count_of_spheres];
SMaterial materials[2];
SCamera uCamera;


SRay GenerateRay(SCamera uCamera)
{
	vec2 coords = glPosition.xy * uCamera.Scale;
	vec3 direction = uCamera.View + uCamera.Side * coords.x + uCamera.Up * coords.y;
	return SRay ( uCamera.Position, normalize(direction));
}

void initializeDefaultScene(out STriangle triangles[count_of_triangles], out SSphere spheres[count_of_spheres])
{
/** TRIANGLES **/
/*front wall */
float coef = 3.0;
triangles[0].v3 = coef * vec3(-5.0, 5.0, 5.0);
triangles[0].v2 = coef * vec3(5.0, 5.0, 5.0);
triangles[0].v1 = coef * vec3(-5.0, -5.0, 5.0);
triangles[0].MaterialIdx = 0;
triangles[1].v1 = coef * vec3(5.0, -5.0, 5.0);
triangles[1].v2 = coef * vec3(5.0, 5.0, 5.0);
triangles[1].v3 = coef * vec3(-5.0, -5.0, 5.0);
triangles[1].MaterialIdx = 0;
/* right wall */
triangles[2].v3 = coef * vec3(5.0, 5.0, 5.0);
triangles[2].v2 = coef * vec3(5.0, 5.0, -15.0);
triangles[2].v1 = coef * vec3(5.0, -5.0, 5.0);
triangles[2].MaterialIdx = 0;
triangles[3].v1 = coef * vec3(5.0, -5.0, -15.0);
triangles[3].v2 = coef * vec3(5.0, 5.0, -15.0);
triangles[3].v3 = coef * vec3(5.0, -5.0, 5.0);
triangles[3].MaterialIdx = 0;
/* back wall */
triangles[4].v3 = coef * vec3(-5.0,-5.0, -15.0);
triangles[4].v2 = coef * vec3( 5.0,-5.0, -15.0);
triangles[4].v1 = coef * vec3(-5.0, 5.0, -15.0);
triangles[4].MaterialIdx = 0;
triangles[5].v3 = coef * vec3( 5.0, 5.0, -15.0);
triangles[5].v2 = coef * vec3(-5.0, 5.0, -15.0);
triangles[5].v1 = coef * vec3( 5.0,-5.0, -15.0);
triangles[5].MaterialIdx = 0;
/* left wall */
triangles[6].v1 = coef * vec3(-5.0,-5.0,-15.0);
triangles[6].v2 = coef * vec3(-5.0, 5.0, 5.0);
triangles[6].v3 = coef * vec3(-5.0, 5.0,-15.0);
triangles[6].MaterialIdx = 0;
triangles[7].v1 = coef * vec3(-5.0,-5.0,-15.0);
triangles[7].v2 = coef * vec3(-5.0,-5.0, 5.0);
triangles[7].v3 = coef * vec3(-5.0, 5.0, 5.0);
triangles[7].MaterialIdx = 0;
/* top wall */
triangles[8].v3 = coef * vec3(-5.0,5.0,-15.0);
triangles[8].v2 = coef * vec3(5.0, 5.0, -15.0);
triangles[8].v1 = coef * vec3(-5.0, 5.0,5.0);
triangles[8].MaterialIdx = 0;
triangles[9].v1 = coef * vec3(5.0,5.0,5.0);
triangles[9].v2 = coef * vec3(5.0, 5.0, -15.0);
triangles[9].v3 = coef * vec3(-5.0, 5.0,5.0);
triangles[9].MaterialIdx = 0;
/* bottom wall */
triangles[10].v1 = coef * vec3(-5.0,-5.0,-15.0);
triangles[10].v2 = coef * vec3(5.0, -5.0, -15.0);
triangles[10].v3 = coef * vec3(-5.0, -5.0,5.0);
triangles[10].MaterialIdx = 0;
triangles[11].v3 = coef * vec3(5.0,-5.0,5.0);
triangles[11].v2 = coef * vec3(5.0,-5.0, -15.0);
triangles[11].v1 = coef * vec3(-5.0, -5.0,5.0);
triangles[11].MaterialIdx = 0;

/** SPHERES **/
spheres[0].Center = vec3(-1.0,-1.0,-2.0);
spheres[0].Radius = 2.0;
spheres[0].MaterialIdx = 0;
spheres[1].Center = vec3(2.0,1.0,2.0);
spheres[1].Radius = 1.0;
spheres[1].MaterialIdx = 0;
spheres[2].Center = vec3(3.0,-5.0,2.0);
spheres[2].Radius = 4.0;
spheres[2].MaterialIdx = 1;
}

bool IntersectSphere (SSphere sphere, SRay ray, out float time )
{	
	ray.Origin -= sphere.Center;

	float A = dot(ray.Direction, ray.Direction );
	float B = dot(ray.Direction, ray.Origin );
	float C = dot(ray.Origin, ray.Origin ) - sphere.Radius * sphere.Radius;
	float D = B * B - A * C;
	if (D >= 0.0)
	{
		D = sqrt( D );
		float t1 = (-B - D) / A;
		float t2 = (-B + D) / A;
		if(t1 < 0 && t2 < 0)
			return false;
		if(min(t1, t2) < 0)
		{
			time = max(t1,t2);
			return true;
		}
		time = min(t1, t2);
		return true;
	}
	return false;
}


bool IntersectTriangle (SRay ray, vec3 v1, vec3 v2, vec3 v3, out float time )
{
	time = -1;
	vec3 A = v2 - v1;
	vec3 B = v3 - v1;
	vec3 N = cross(A,B);
	
	float NdotRayDirection = dot(N, ray.Direction); /* eto N * D */
	if (abs(NdotRayDirection) < 0.001) return false; 
	float d = dot(N, v1); /* normal * (X - Po) = 0 => N * X - N * Po = 0 => N * X = d */
	float t = -(dot(N, ray.Origin) - d) / NdotRayDirection; 

	if (t < 0) return false; 
	vec3 P = ray.Origin + t * ray.Direction;

	vec3 C;

	vec3 edge1 = v2 - v1;
	vec3 VP1 = P - v1;
	C = cross(edge1, VP1);
	if (dot(N, C) < 0) return false;
	vec3 edge2 = v3 - v2;
	vec3 VP2 = P - v2;
	C = cross(edge2, VP2);
	if (dot(N, C) < 0) return false; 
	vec3 edge3 = v1 - v3;
	vec3 VP3 = P - v3;
	C = cross(edge3, VP3);
	if (dot(N, C) < 0) return false; 
	time = t;
	return true; 
}

bool Raytrace(SRay ray, SSphere spheres[count_of_spheres], STriangle triangles[count_of_triangles], SMaterial materials[2], float start, float final, inout SIntersection intersect)
{
	bool result = false;
	float test = start;
	intersect.Time = final;
	for(int i = 0; i < count_of_spheres; i++)
	{
		SSphere sphere = spheres[i];
		if(IntersectSphere(sphere, ray, test ) && test < intersect.Time )
		{
			intersect.Time = test;
			intersect.Point = ray.Origin + ray.Direction * test;
			intersect.Normal = normalize ( intersect.Point - spheres[i].Center );
			intersect.Color = materials[0].Color;
			intersect.LightCoeffs = materials[0].LightCoeffs;
			intersect.ReflectionCoef = materials[0].ReflectionCoef;
			intersect.RefractionCoef = materials[0].RefractionCoef;
			if (i == 0)
				intersect.MaterialType = DIFFUSE;
			else
				intersect.MaterialType = materials[0].MaterialType;
			result = true;
		}
	}
	for(int i = 0; i < count_of_triangles; i++)
	{
		STriangle triangle = triangles[i];
		if(IntersectTriangle(ray, triangle.v1, triangle.v2, triangle.v3, test) && test < intersect.Time)
		{
			intersect.Time = test;
			intersect.Point = ray.Origin + ray.Direction * test;
			intersect.Normal = normalize(cross(triangle.v1 - triangle.v2, triangle.v3 - triangle.v2));
			if(i < 2)
				intersect.Color = vec3(0.41, 0, 0.78);
			else if (i < 4)
				intersect.Color = vec3(0.89, 0.21, 0.21);
			else if (i < 6)
				intersect.Color = vec3(0.3, 0.95, 0.33);
			else if (i < 8)
				intersect.Color = vec3(1, 0.56, 0.14);
			else if (i < 10)
				intersect.Color = vec3(1, 1, 1);
			else if (i < 12)
				intersect.Color = vec3(0.93, 1, 0.13);
			intersect.LightCoeffs = materials[1].LightCoeffs;
			intersect.ReflectionCoef = materials[1].ReflectionCoef;
			intersect.RefractionCoef = materials[1].RefractionCoef;
			intersect.MaterialType = materials[1].MaterialType;
			result = true;
		}
	}
	return result;
}

void initializeDefaultLightMaterials(out SMaterial materials[2])
{
	//** LIGHT **//
	/** MATERIALS **/
	vec4 lightCoefs = vec4(0.4,0.9,0.0,512.0);
	
	materials[0].Color = vec3(0.45, 0.46, 0.91);
	materials[0].LightCoeffs = vec4(lightCoefs);
	materials[0].ReflectionCoef = 0.4;
	materials[0].RefractionCoef = 0.5;
	materials[0].MaterialType = 2;
	
	materials[1].Color = vec3(0.24, 0.62, 0.98);
	materials[1].LightCoeffs = vec4(lightCoefs);
	materials[1].ReflectionCoef = 0.5;
	materials[1].RefractionCoef = 1.0;
	materials[1].MaterialType = 1;
	
	
}

vec3 Phong (SIntersection intersect, float shadow)
{	
	vec3 light = normalize ( uLightPosition - intersect.Point ); /*vector edinichnoy dlini */
	float diffuse = max(dot(light, intersect.Normal), 0.0);
	vec3 view = normalize(uCamera.Position - intersect.Point);
	vec3 reflected= reflect( -view, intersect.Normal );
	float specular = pow(max(dot(reflected, light), 0.0), intersect.LightCoeffs.w);
	return intersect.LightCoeffs.x * intersect.Color + intersect.LightCoeffs.y * diffuse * intersect.Color * shadow + intersect.LightCoeffs.z * specular;
}

float Shadow(SIntersection intersect)
{
	float shadowing = 1.0;
	vec3 direction = normalize(uLightPosition - intersect.Point);
	float distanceLight = distance(uLightPosition, intersect.Point);
	SRay shadowRay = SRay(intersect.Point + direction * 0.001, direction);
	SIntersection shadowIntersect;
	shadowIntersect.Time = 1000000.0;
	if(Raytrace(shadowRay, spheres, triangles, materials, 0, distanceLight, shadowIntersect))
	{
	shadowing = 0.0;
	}
	return shadowing;
}

SCamera initializeDefaultCamera()
{
 SCamera camera;
 camera.Position = vec3(0.0, 0.0, -10.0);
 camera.View = vec3(0.0, 0.0, 1.0);
 camera.Up = vec3(0.0, 1.0, 0.0);
 camera.Side = vec3(1.0, 0.0, 0.0);
 camera.Scale = vec2(1.0);
 return camera; 
}





void main(void)
{
	float start = 0;
	float final = 1000000.0;
	uCamera = initializeDefaultCamera();
	SRay ray = GenerateRay(uCamera);
	initializeDefaultLightMaterials(materials);
	SIntersection intersect;
	intersect.Time = 1000000.0;
	vec3 resultColor = vec3(0,0,0);	
	initializeDefaultScene ( triangles, spheres );

	
	STracingRay trRay = STracingRay(ray, 1, 0);
	pushRay(trRay);
	while(!isEmpty())
	{
		trRay = popRay();
		ray = trRay.ray;
		intersect.Time = 1000000.0;
		if (Raytrace(ray, spheres, triangles, materials, start, final, intersect) == true)
		{
			switch(intersect.MaterialType)
			{
				case DIFFUSE_REFLECTION:
				{
					float shadowing = Shadow(intersect);
					resultColor += trRay.contribution * Phong ( intersect, shadowing );
					break;
				}
				case MIRROR_REFLECTION:
				{
					if(intersect.ReflectionCoef < 1)
					{
						float contribution = trRay.contribution * (1 - intersect.ReflectionCoef);
						float shadowing = Shadow(intersect);
						resultColor += contribution * Phong(intersect, shadowing);
					}
					vec3 reflectDirection = reflect(ray.Direction, intersect.Normal);
					
					float contribution = trRay.contribution * intersect.ReflectionCoef;
					STracingRay reflectRay = STracingRay(SRay(intersect.Point + reflectDirection * 0.001, reflectDirection), contribution, trRay.depth + 1);
					if (trRay.depth < 10)
						pushRay(reflectRay);
					break;
				}
			}
		} 
	}
	FragColor = vec4 (resultColor, 1.0);
}